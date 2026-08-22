#!/usr/bin/env python3
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from urllib.parse import quote
import json
import os
import threading
import urllib.error
import urllib.request
from datetime import datetime, timezone


ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
DATA = ROOT / "data" / "store.json"
STORE_BUCKET = os.environ.get("WEDDING_STORE_BUCKET")
STORE_OBJECT = os.environ.get("WEDDING_STORE_OBJECT", "store.json")
LOCK = threading.Lock()


DEFAULT_TASKS = [
    {
        "id": "venue-contract",
        "category": "Foundation",
        "title": "Confirm Blue Venado venue contract and payment schedule",
        "due": "2026-05-31",
        "owner": "Both",
        "priority": "High",
        "done": False,
    },
    {
        "id": "budget",
        "category": "Foundation",
        "title": "Set total wedding budget and category caps",
        "due": "2026-06-15",
        "owner": "Both",
        "priority": "High",
        "done": False,
    },
    {
        "id": "planner-vendors",
        "category": "Vendors",
        "title": "Choose local planner or day-of coordinator in Playa del Carmen",
        "due": "2026-06-30",
        "owner": "Cedric",
        "priority": "High",
        "done": False,
    },
    {
        "id": "guest-list",
        "category": "Guests",
        "title": "Build master guest list with households and emails",
        "due": "2026-07-15",
        "owner": "Both",
        "priority": "High",
        "done": False,
    },
    {
        "id": "save-date",
        "category": "Guests",
        "title": "Send save-the-dates and travel heads-up",
        "due": "2026-08-01",
        "owner": "Mariana",
        "priority": "High",
        "done": False,
    },
    {
        "id": "hotel-blocks",
        "category": "Travel",
        "title": "Reserve hotel block options near the celebration",
        "due": "2026-08-15",
        "owner": "Cedric",
        "priority": "High",
        "done": False,
    },
    {
        "id": "photographer-video",
        "category": "Vendors",
        "title": "Book photographer and videographer",
        "due": "2026-09-01",
        "owner": "Both",
        "priority": "High",
        "done": False,
    },
    {
        "id": "music",
        "category": "Vendors",
        "title": "Book music for ceremony, cocktail hour, and party",
        "due": "2026-09-15",
        "owner": "Both",
        "priority": "Medium",
        "done": False,
    },
    {
        "id": "officiant",
        "category": "Ceremony",
        "title": "Choose officiant and ceremony language flow",
        "due": "2026-10-01",
        "owner": "Mariana",
        "priority": "Medium",
        "done": False,
    },
    {
        "id": "catering-menu",
        "category": "Food",
        "title": "Plan menu, tastings, dietary options, and late-night bites",
        "due": "2026-11-01",
        "owner": "Both",
        "priority": "High",
        "done": False,
    },
    {
        "id": "decor-florals",
        "category": "Design",
        "title": "Define visual direction, florals, lighting, and rentals",
        "due": "2026-11-15",
        "owner": "Mariana",
        "priority": "Medium",
        "done": False,
    },
    {
        "id": "wardrobe",
        "category": "Attire",
        "title": "Choose wedding outfits, fittings, and backup travel plan",
        "due": "2026-12-15",
        "owner": "Both",
        "priority": "Medium",
        "done": False,
    },
    {
        "id": "legal-paperwork",
        "category": "Legal",
        "title": "Confirm civil/religious paperwork and translation needs",
        "due": "2027-01-15",
        "owner": "Both",
        "priority": "High",
        "done": False,
    },
    {
        "id": "website-rsvp",
        "category": "Guests",
        "title": "Publish guest details and RSVP deadline",
        "due": "2027-01-31",
        "owner": "Cedric",
        "priority": "High",
        "done": False,
    },
    {
        "id": "invitations",
        "category": "Guests",
        "title": "Send formal invitations",
        "due": "2027-02-01",
        "owner": "Both",
        "priority": "High",
        "done": False,
    },
    {
        "id": "weekend-activities",
        "category": "Weekend",
        "title": "Confirm Thursday through Tuesday activity schedule",
        "due": "2027-02-15",
        "owner": "Both",
        "priority": "Medium",
        "done": False,
    },
    {
        "id": "transport",
        "category": "Travel",
        "title": "Arrange airport, hotel, and wedding-day transportation",
        "due": "2027-03-01",
        "owner": "Cedric",
        "priority": "Medium",
        "done": False,
    },
    {
        "id": "final-rsvps",
        "category": "Guests",
        "title": "Close RSVPs and chase missing answers",
        "due": "2027-03-15",
        "owner": "Both",
        "priority": "High",
        "done": False,
    },
    {
        "id": "seating",
        "category": "Reception",
        "title": "Create seating plan and meal counts",
        "due": "2027-04-01",
        "owner": "Mariana",
        "priority": "High",
        "done": False,
    },
    {
        "id": "timeline",
        "category": "Weekend",
        "title": "Lock full wedding-weekend timeline with vendors",
        "due": "2027-04-10",
        "owner": "Both",
        "priority": "High",
        "done": False,
    },
    {
        "id": "final-payments",
        "category": "Vendors",
        "title": "Send final vendor payments and tips envelope plan",
        "due": "2027-04-15",
        "owner": "Cedric",
        "priority": "High",
        "done": False,
    },
    {
        "id": "packing",
        "category": "Travel",
        "title": "Pack rings, documents, outfits, vows, and emergency kit",
        "due": "2027-04-25",
        "owner": "Both",
        "priority": "High",
        "done": False,
    },
]

DEFAULT_ACTIVITIES = [
    {
        "day": "Thursday",
        "date": "April 29, 2027",
        "title": "Isla Mujeres optional icebreaker",
        "time": "Day trip",
        "place": "Isla Mujeres",
        "description": "Optional snorkeling trip so guests can meet before the wedding weekend begins.",
    },
    {
        "day": "Friday",
        "date": "April 30, 2027",
        "title": "Cenote ceremony",
        "time": "5 PM",
        "place": "Cenote, Riviera Maya",
        "description": "Ceremony at the cenote followed by an optional swim. Guests should bring swim clothes.",
        "map_url": "https://maps.app.goo.gl/T1tiY36VLHQUkE6k6?g_st=ic",
    },
    {
        "day": "Friday",
        "date": "April 30, 2027",
        "title": "Intimate family dinner",
        "time": "8 PM",
        "place": "To be confirmed",
        "description": "Dinner with the couple and their intimate family.",
        "invite_only": True,
    },
    {
        "day": "Saturday",
        "date": "May 1, 2027",
        "title": "Blue Venado party",
        "time": "5 PM",
        "place": "Blue Venado, Playa del Carmen",
        "description": "Guests are expected at Blue Venado at 5 PM for the party.",
    },
    {
        "day": "Sunday",
        "date": "May 2, 2027",
        "title": "Playa del Carmen city center visit",
        "time": "Afternoon / evening",
        "place": "Playa del Carmen city center",
        "description": "A relaxed visit to the city center after the wedding weekend.",
    },
    {
        "day": "Monday",
        "date": "May 3, 2027",
        "title": "Chichen Itza",
        "time": "Day trip",
        "place": "Chichen Itza",
        "description": "Optional day trip to Chichen Itza.",
    },
    {
        "day": "Tuesday",
        "date": "May 4, 2027",
        "title": "Xcaret optional",
        "time": "Afternoon / evening",
        "place": "Xcaret",
        "description": "Optional afternoon or evening visit to Xcaret.",
    },
    {
        "day": "Hidden gem",
        "date": "Worth the detour",
        "title": "Holbox",
        "time": "Optional day trip",
        "place": "Holbox Island",
        "description": "A slower island escape for anyone extending their stay in Quintana Roo.",
    },
]


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def default_store():
    return {
        "couple": {"bride": "Mariana", "groom": "Cedric"},
        "wedding": {"date": "2027-05-01", "location": "Playa del Carmen"},
        "tasks": DEFAULT_TASKS,
        "activities": DEFAULT_ACTIVITIES,
        "invitees": [],
        "rsvps": [],
        "updated_at": now_iso(),
    }


def read_local_seed():
    if not DATA.exists():
        return default_store()
    with DATA.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def gcp_access_token():
    request = urllib.request.Request(
        "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token",
        headers={"Metadata-Flavor": "Google"},
    )
    with urllib.request.urlopen(request, timeout=5) as response:
        payload = json.loads(response.read().decode("utf-8"))
    return payload["access_token"]


def gcs_request(method, url, body=None):
    headers = {"Authorization": f"Bearer {gcp_access_token()}"}
    if body is not None:
        headers["Content-Type"] = "application/json; charset=utf-8"
    request = urllib.request.Request(url, data=body, headers=headers, method=method)
    with urllib.request.urlopen(request, timeout=10) as response:
        return response.read()


def read_remote_store():
    object_name = quote(STORE_OBJECT, safe="")
    media_url = f"https://storage.googleapis.com/storage/v1/b/{STORE_BUCKET}/o/{object_name}?alt=media"
    try:
        body = gcs_request("GET", media_url)
        return json.loads(body.decode("utf-8"))
    except urllib.error.HTTPError as exc:
        if exc.code != 404:
            raise
        store = read_local_seed()
        write_remote_store(store)
        return store


def write_remote_store(store):
    object_name = quote(STORE_OBJECT, safe="")
    upload_url = f"https://storage.googleapis.com/upload/storage/v1/b/{STORE_BUCKET}/o?uploadType=media&name={object_name}"
    body = json.dumps(store, indent=2, ensure_ascii=False).encode("utf-8")
    gcs_request("POST", upload_url, body)


def read_store():
    if STORE_BUCKET:
        return read_remote_store()
    if not DATA.exists():
        store = default_store()
        write_store(store)
        return store
    with DATA.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def write_store(store):
    if STORE_BUCKET:
        store["updated_at"] = now_iso()
        write_remote_store(store)
        return
    DATA.parent.mkdir(parents=True, exist_ok=True)
    store["updated_at"] = now_iso()
    temp = DATA.with_suffix(".tmp")
    with temp.open("w", encoding="utf-8") as handle:
        json.dump(store, handle, indent=2, ensure_ascii=False)
    temp.replace(DATA)


def read_body(handler):
    length = int(handler.headers.get("Content-Length", "0"))
    raw = handler.rfile.read(length) if length else b"{}"
    return json.loads(raw.decode("utf-8"))


def normalize_email(email):
    return (email or "").strip().lower()


class WeddingHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        parsed = urlparse(path)
        clean = parsed.path.lstrip("/")
        target = PUBLIC / clean
        if target.is_dir():
            target = target / "index.html"
        return str(target)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/state":
            self.send_json(read_store())
            return
        if parsed.path == "/api/invitees":
            self.send_json({"invitees": read_store().get("invitees", [])})
            return

        requested = PUBLIC / parsed.path.lstrip("/")
        if parsed.path == "/budget":
            self.path = "/budget.html"
        elif parsed.path in {"/", "/guest", "/planner"} or not requested.exists():
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        try:
            if parsed.path == "/api/tasks":
                self.update_task()
                return
            if parsed.path == "/api/rsvps":
                self.save_rsvp()
                return
            if parsed.path == "/api/invitees/seed":
                self.seed_invitees()
                return
            if parsed.path == "/api/invitees":
                self.save_invitee()
                return
            self.send_error(404, "Unknown API route")
        except json.JSONDecodeError:
            self.send_error(400, "Invalid JSON")
        except ValueError as exc:
            self.send_error(400, str(exc))

    def update_task(self):
        payload = read_body(self)
        task_id = payload.get("id")
        if not task_id:
            raise ValueError("Task id is required")

        with LOCK:
            store = read_store()
            task = next((item for item in store["tasks"] if item["id"] == task_id), None)
            if not task:
                raise ValueError("Task not found")
            task["done"] = bool(payload.get("done"))
            task["completed_at"] = now_iso() if task["done"] else None
            write_store(store)

        self.send_json({"task": task, "summary": summarize(store)})

    def save_rsvp(self):
        payload = read_body(self)
        name = (payload.get("primaryName") or "").strip()
        email = normalize_email(payload.get("email"))
        if not name:
            raise ValueError("Name is required")
        if "attending" not in payload:
            raise ValueError("Attendance answer is required")

        guests = []
        for guest in payload.get("guests", []):
            guest_name = (guest.get("name") or "").strip()
            if guest_name:
                guests.append({"name": guest_name, "type": guest.get("type", "Guest")})

        raw_activities = payload.get("activities") or {}
        allowed_activity_values = {"yes", "no", "maybe", ""}
        activities = {
            key: value
            for key, value in raw_activities.items()
            if isinstance(key, str) and value in allowed_activity_values
        }

        record = {
            "id": email or f"{name.lower().replace(' ', '-')}-{int(datetime.now().timestamp())}",
            "primaryName": name,
            "email": email,
            "attending": bool(payload.get("attending")),
            "guests": guests,
            "diet": (payload.get("diet") or "").strip(),
            "notes": (payload.get("notes") or "").strip(),
            "song": (payload.get("song") or "").strip(),
            "whatsapp": (payload.get("whatsapp") or "").strip(),
            "activities": activities,
            "created_at": now_iso(),
            "updated_at": now_iso(),
        }

        with LOCK:
            store = read_store()
            existing = next(
                (
                    index
                    for index, item in enumerate(store["rsvps"])
                    if (payload.get("id") and item.get("id") == payload.get("id"))
                    or (record["email"] and item.get("email") == record["email"])
                ),
                None,
            )
            if existing is None:
                store["rsvps"].append(record)
            else:
                record["created_at"] = store["rsvps"][existing].get("created_at", record["created_at"])
                store["rsvps"][existing] = record
            write_store(store)

        self.send_json({"rsvp": record, "summary": summarize(store)})

    def seed_invitees(self):
        payload = read_body(self)
        requested = payload.get("names") if isinstance(payload, dict) else []
        names = []
        seen = set()
        for value in requested if isinstance(requested, list) else []:
            name = str(value or "").strip()
            key = name.casefold()
            if name and key not in seen:
                names.append(name)
                seen.add(key)

        with LOCK:
            store = read_store()
            invitees = store.setdefault("invitees", [])
            existing = {item.get("name", "").casefold() for item in invitees}
            timestamp = now_iso()
            for index, name in enumerate(names):
                if name.casefold() not in existing:
                    invitees.append({"id": f"invitee-{int(datetime.now().timestamp() * 1000)}-{index}", "name": name, "created_at": timestamp, "updated_at": timestamp})
            invitees.sort(key=lambda item: item.get("name", "").casefold())
            write_store(store)

        self.send_json({"invitees": invitees})

    def save_invitee(self):
        payload = read_body(self)
        name = str(payload.get("name") or "").strip()
        if not name:
            raise ValueError("Invitee name is required")
        invitee_id = str(payload.get("id") or "").strip()

        with LOCK:
            store = read_store()
            invitees = store.setdefault("invitees", [])
            timestamp = now_iso()
            if invitee_id:
                invitee = next((item for item in invitees if item.get("id") == invitee_id), None)
                if not invitee:
                    raise ValueError("Invitee not found")
                invitee["name"] = name
                invitee["updated_at"] = timestamp
            else:
                invitee = {"id": f"invitee-{int(datetime.now().timestamp() * 1000)}", "name": name, "created_at": timestamp, "updated_at": timestamp}
                invitees.append(invitee)
            invitees.sort(key=lambda item: item.get("name", "").casefold())
            write_store(store)

        self.send_json({"invitee": invitee, "invitees": invitees})

    def send_json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format, *args):
        print(f"{self.address_string()} - {format % args}")


def summarize(store):
    tasks = store.get("tasks", [])
    rsvps = store.get("rsvps", [])
    attending = [item for item in rsvps if item.get("attending")]
    party_count = sum(1 + len(item.get("guests", [])) for item in attending)
    return {
        "tasks_total": len(tasks),
        "tasks_done": len([item for item in tasks if item.get("done")]),
        "rsvps_total": len(rsvps),
        "rsvps_confirmed": len(attending),
        "party_count": party_count,
    }


if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8787"))
    if os.environ.get("K_SERVICE"):
        host = "0.0.0.0"
    server = ThreadingHTTPServer((host, port), WeddingHandler)
    print(f"Wedding app running at http://{host}:{port}")
    server.serve_forever()
