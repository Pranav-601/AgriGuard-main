import json
import os
import re
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import google.generativeai as genai
import requests
from dotenv import load_dotenv
from flask import Blueprint, jsonify, request

from geometry.routes import get_user_from_token, get_user_polygons


# Load environment specific to the crop recommendation service
_dotenv_path = Path(__file__).parent / ".env"
load_dotenv(_dotenv_path, override=False)


crop_recommendation_bp = Blueprint("crop_recommendation", __name__)


_GEMINI_MODEL_NAME = os.getenv("GEMINI_MODEL_NAME", "gemini-2.0-flash")
_GEOAPIFY_KEY = os.getenv("GEOAPIFY_KEY")
_GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
_GENAI_MODEL: Optional[genai.GenerativeModel] = None


def _get_genai_model() -> genai.GenerativeModel:
	"""Lazily configure and return the Gemini model instance."""
	global _GENAI_MODEL

	if _GENAI_MODEL is None:
		if not _GEMINI_API_KEY:
			raise RuntimeError("Missing GEMINI_API_KEY for crop recommendations")

		genai.configure(api_key=_GEMINI_API_KEY)
		_GENAI_MODEL = genai.GenerativeModel(_GEMINI_MODEL_NAME)

	return _GENAI_MODEL


def _select_polygon(polygons: List[Dict], polygon_id: Optional[str]) -> Optional[Dict]:
	"""Pick the polygon requested by id, or fall back to the latest entry."""
	if not polygons:
		return None

	if polygon_id:
		for polygon in polygons:
			if str(polygon.get("polygon_id")) == polygon_id:
				return polygon

	# Fall back to the most recently saved polygon (assuming append order)
	return polygons[-1]


def _calculate_centroid(points: List[Dict]) -> Tuple[float, float]:
	"""Compute a simple centroid by averaging latitude and longitude."""
	lat_sum = 0.0
	lon_sum = 0.0

	for point in points:
		lat_sum += float(point.get("lat"))
		lon_sum += float(point.get("lng"))

	total = len(points)
	return lat_sum / total, lon_sum / total


def _reverse_geocode(lat: float, lon: float) -> Dict:
	"""Resolve the centroid to a human readable location via Geoapify."""
	if not _GEOAPIFY_KEY:
		raise RuntimeError("Missing GEOAPIFY_KEY for crop recommendations")

	params = {
		"lat": lat,
		"lon": lon,
		"format": "json",
		"apiKey": _GEOAPIFY_KEY,
	}

	response = requests.get(
		"https://api.geoapify.com/v1/geocode/reverse",
		params=params,
		timeout=10,
	)
	response.raise_for_status()
	payload = response.json()

	# Geoapify may return "results" or "features" structures.
	if isinstance(payload, dict):
		if "results" in payload and payload["results"]:
			return payload["results"][0]
		if "features" in payload and payload["features"]:
			properties = payload["features"][0].get("properties") or {}
			return properties

	return {}


def _build_location_summary(reverse_geocode_result: Dict) -> str:
	"""Summarise the reverse geocode result for prompting."""
	if not reverse_geocode_result:
		return "Unknown location"

	for key in ("formatted", "address_line1"):
		formatted = reverse_geocode_result.get(key)
		if formatted:
			return formatted

	components = [
		reverse_geocode_result.get("name"),
		reverse_geocode_result.get("city"),
		reverse_geocode_result.get("state"),
		reverse_geocode_result.get("country"),
	]
	filtered = [part for part in components if part]
	return ", ".join(filtered) if filtered else "Unknown location"


def _prompt_llm(location_summary: str, polygon: Dict, centroid: Tuple[float, float]) -> str:
	"""Send a structured request to Gemini for crop recommendations."""
	model = _get_genai_model()
	area_acres = polygon.get("area_acres") or polygon.get("area_sq_m")
	centroid_lat, centroid_lon = centroid

	prompt = f"""
You are an agronomy assistant helping farmers select suitable crops.
Use the following context about the farmland and respond with a concise JSON payload.

Context:
- Region description: {location_summary}
- Centroid latitude: {centroid_lat:.6f}
- Centroid longitude: {centroid_lon:.6f}
- Estimated area (acres): {area_acres if area_acres else "Unknown"}
- Polygon coordinates: {polygon.get("coordinates")}

Instructions:
1. Recommend 3-5 crops that fit the climate and geography.
2. Provide a short rationale for each crop, highlighting soil or climate alignment.
3. Include ideal sowing window and any risk considerations.
4. Return data strictly as JSON matching this schema:
{{
  "region": "<short human friendly location>",
  "crops": [
	{{
	  "name": "<crop name>",
	  "rationale": "<one sentence reason>",
	  "sowing_window": "<ideal sowing period>",
	  "risk_notes": "<key risks or mitigation>"
	}}
  ]
}}

Do not include markdown code fences or additional narration.
"""

	result = model.generate_content(prompt)
	# Some SDK responses place text under result.text, others under result.candidates.
	if hasattr(result, "text") and result.text:
		return result.text

	candidates = getattr(result, "candidates", [])
	for item in candidates:
		content = item.get("content") if isinstance(item, dict) else getattr(item, "content", None)
		if not content:
			continue
		parts = getattr(content, "parts", None)
		if isinstance(parts, list) and parts:
			text_part = parts[0]
			if isinstance(text_part, dict):
				maybe_text = text_part.get("text")
				if maybe_text:
					return maybe_text
			maybe_text = getattr(text_part, "text", None)
			if maybe_text:
				return maybe_text

	raise RuntimeError("Gemini response did not contain text content")


def _extract_json(payload: str) -> Dict:
	"""Attempt to parse JSON from LLM output, even if extra text is present."""
	payload = payload.strip()

	try:
		return json.loads(payload)
	except json.JSONDecodeError:
		pass

	match = re.search(r"\{.*\}", payload, flags=re.DOTALL)
	if match:
		try:
			return json.loads(match.group(0))
		except json.JSONDecodeError:
			pass

	return {"raw_text": payload}


@crop_recommendation_bp.route("/recommendations", methods=["GET"])
def get_crop_recommendations():
	"""Return crop recommendations for the authenticated user's farmland."""
	try:
		current_user_email = get_user_from_token()
		if not current_user_email:
			return jsonify({"error": "Authentication required"}), 401

		polygons = get_user_polygons(current_user_email)
		if not polygons:
			return jsonify({"error": "No saved polygons found for user"}), 404

		polygon_id = request.args.get("polygon_id")
		polygon = _select_polygon(polygons, polygon_id)
		if not polygon:
			return jsonify({"error": "Requested polygon not found"}), 404

		coordinates = polygon.get("coordinates") or polygon.get("points")
		if not coordinates:
			return jsonify({"error": "Polygon does not contain coordinates"}), 400

		centroid = _calculate_centroid(coordinates)
		reverse_geocode = _reverse_geocode(*centroid)
		location_summary = _build_location_summary(reverse_geocode)

		llm_output = _prompt_llm(location_summary, polygon, centroid)
		structured_response = _extract_json(llm_output)

		response_payload = {
			"success": True,
			"user": current_user_email,
			"polygon_id": polygon.get("polygon_id"),
			"selected_polygon_name": polygon.get("name"),
			"centroid": {"lat": centroid[0], "lng": centroid[1]},
			"location": {
				"summary": location_summary,
				"reverse_geocode": reverse_geocode,
			},
			"recommendations": structured_response,
		}

		return jsonify(response_payload), 200

	except requests.HTTPError as http_error:
		status = http_error.response.status_code if http_error.response else 502
		return (
			jsonify({"error": "Geoapify request failed", "details": str(http_error)}),
			status,
		)
	except Exception as exc:
		return jsonify({"error": "Unable to generate crop recommendations", "details": str(exc)}), 500
