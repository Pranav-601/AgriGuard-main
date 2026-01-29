"""Persistent chat history helpers for the RAG chatbot.

Stores user/assistant turns in MongoDB so that we can rebuild
conversation context per chat_id.
"""

from __future__ import annotations

import logging
from collections import defaultdict
from datetime import datetime, timezone
from typing import Dict, List, Optional

from pymongo.collection import Collection
from pymongo.errors import PyMongoError

from db import db

LOGGER = logging.getLogger(__name__)


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class ChatHistoryStore:
    """Persist chat sessions + messages with a soft in-memory fallback."""

    def __init__(
        self,
        sessions_collection: Optional[Collection] = None,
        messages_collection: Optional[Collection] = None,
        history_limit: int = 10,
    ) -> None:
        self.sessions_collection = sessions_collection or db["chat_sessions"]
        self.messages_collection = messages_collection or db["chat_messages"]
        self.history_limit = history_limit
        self._fallback_store: defaultdict[str, List[Dict[str, str]]] = defaultdict(list)
        self._fallback_sessions: set[str] = set()
        self._use_fallback = False

        # Probe the database early so we can gracefully degrade.
        try:
            self.sessions_collection.database.client.admin.command("ping")
        except Exception as exc:  # pragma: no cover - only hits if DB missing
            LOGGER.warning("Chat history store falling back to memory: %s", exc)
            self._use_fallback = True

    def _ensure_session(self, chat_id: str, metadata: Optional[Dict[str, str]] = None) -> None:
        metadata = metadata or {}
        if self._use_fallback:
            if chat_id not in self._fallback_sessions:
                self._fallback_sessions.add(chat_id)
            return

        now = _utc_now()
        update_doc = {
            "$setOnInsert": {
                "chat_id": chat_id,
                "created_at": now,
            },
            "$set": {"updated_at": now},
        }
        update_doc["$set"].update(metadata)

        try:
            self.sessions_collection.update_one({"chat_id": chat_id}, update_doc, upsert=True)
        except PyMongoError as exc:
            LOGGER.error("Unable to upsert chat session %s: %s", chat_id, exc)
            self._use_fallback = True

    def append_interaction(
        self,
        chat_id: str,
        user_message: str,
        assistant_message: str,
        user_id: Optional[str] = None,
        metadata: Optional[Dict[str, str]] = None,
    ) -> None:
        """Record a user/assistant exchange."""

        meta = metadata or {}
        if user_id:
            meta.setdefault("user_id", user_id)

        self._ensure_session(chat_id, meta)

        timestamp = _utc_now()

        if self._use_fallback:
            self._fallback_store[chat_id].append({"role": "user", "content": user_message, "timestamp": timestamp})
            self._fallback_store[chat_id].append({"role": "assistant", "content": assistant_message, "timestamp": timestamp})
            return

        docs = [
            {
                "chat_id": chat_id,
                "role": "user",
                "content": user_message,
                "timestamp": timestamp,
                "user_id": user_id,
            },
            {
                "chat_id": chat_id,
                "role": "assistant",
                "content": assistant_message,
                "timestamp": timestamp,
                "user_id": user_id,
            },
        ]

        try:
            self.messages_collection.insert_many(docs)
        except PyMongoError as exc:
            LOGGER.error("Unable to append chat interaction %s: %s", chat_id, exc)
            # Fall back to in-memory logging if DB temporarily unavailable.
            self._use_fallback = True
            self._fallback_store[chat_id].extend(docs)

    def get_history(self, chat_id: str, limit: Optional[int] = None) -> List[Dict[str, str]]:
        """Return the most recent messages for a chat_id."""

        limit = limit or self.history_limit

        if self._use_fallback:
            history = self._fallback_store.get(chat_id, [])
            return history[-limit:]

        cursor = (
            self.messages_collection.find({"chat_id": chat_id}, {"_id": 0})
            .sort("timestamp", -1)
            .limit(limit)
        )
        messages = list(cursor)
        messages.reverse()
        return messages

    def reset_chat(self, chat_id: str) -> None:
        """Delete all persisted messages for a chat_id."""

        if self._use_fallback:
            self._fallback_store.pop(chat_id, None)
            self._fallback_sessions.discard(chat_id)
            return

        try:
            self.messages_collection.delete_many({"chat_id": chat_id})
            self.sessions_collection.delete_one({"chat_id": chat_id})
        except PyMongoError as exc:
            LOGGER.error("Unable to reset chat %s: %s", chat_id, exc)

    def list_chats(self, user_id: Optional[str] = None) -> List[Dict[str, str]]:
        """Return metadata for active chats (optional per user)."""

        if self._use_fallback:
            return [{"chat_id": chat_id} for chat_id in sorted(self._fallback_sessions)]

        query = {"user_id": user_id} if user_id else {}
        projection = {"_id": 0, "chat_id": 1, "created_at": 1, "updated_at": 1, "user_id": 1}
        return list(self.sessions_collection.find(query, projection))
