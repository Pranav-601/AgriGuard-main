import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

client = MongoClient(MONGO_URI)
db = client["redact"]

users_col = db["users"]
log_col = db["logbook"]
scheme_col = db["schemes"]