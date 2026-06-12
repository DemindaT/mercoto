#!/usr/bin/env python3
"""End-to-end test of all business-side API endpoints."""
import json
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

BASE = "http://localhost:5294/api"
LOG_PATH = "/Users/deminda/Downloads/stitch_fresha_design_system_clone/.cursor/debug-ed90c5.log"


def log(hypothesis_id: str, message: str, data: dict):
    entry = {
        "sessionId": "ed90c5",
        "runId": "api-test",
        "hypothesisId": hypothesis_id,
        "location": "test_business_api.py",
        "message": message,
        "data": data,
        "timestamp": int(time.time() * 1000),
    }
    with open(LOG_PATH, "a") as f:
        f.write(json.dumps(entry) + "\n")


def request(method, path, token=None, body=None):
    url = f"{BASE}{path}"
    headers = {"Accept": "application/json", "Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            raw = resp.read().decode()
            parsed = json.loads(raw) if raw else None
            return resp.status, parsed
    except urllib.error.HTTPError as e:
        raw = e.read().decode()
        try:
            parsed = json.loads(raw) if raw else {"error": raw}
        except json.JSONDecodeError:
            parsed = {"error": raw}
        return e.code, parsed


def assert_ok(name: str, status: int, expected=(200, 201, 204)):
    ok = status in (expected if isinstance(expected, tuple) else (expected,))
    log("RESULT", name, {"status": status, "pass": ok})
    return ok


def main():
    results = []

    # H1: Public health
    status, health = request("GET", "/health")
    results.append(assert_ok("GET /health", status, 200))
    log("H1", "health", {"status": status, "body": health})

    # H2: Auth dev token
    status, auth = request("POST", "/auth/dev-token", body={})
    results.append(assert_ok("POST /auth/dev-token", status, 200))
    if status != 200:
        print("FATAL: cannot get dev token", auth)
        sys.exit(1)
    token = auth["accessToken"]
    refresh = auth["refreshToken"]
    business_id = auth["businesses"][0]["id"]
    log("H2", "dev_token", {"businessId": business_id, "userEmail": auth["user"]["email"]})

    # Auth me + refresh + deprecated endpoints
    status, me = request("GET", "/auth/me", token=token)
    results.append(assert_ok("GET /auth/me", status, 200))

    status, refreshed = request("POST", "/auth/refresh", body={"refreshToken": refresh})
    results.append(assert_ok("POST /auth/refresh", status, 200))
    token = refreshed.get("accessToken", token)

    status, _ = request("POST", "/auth/login", body={})
    results.append(assert_ok("POST /auth/login (disabled)", status, 400))

    status, _ = request("POST", "/auth/register", body={})
    results.append(assert_ok("POST /auth/register (disabled)", status, 400))

    # H3: Business accounts + dashboard
    status, my = request("GET", "/business/my", token=token)
    results.append(assert_ok("GET /business/my", status, 200))

    status, overview = request("GET", f"/business/{business_id}/dashboard/overview", token=token)
    results.append(assert_ok("GET dashboard/overview", status, 200))
    log("H3", "overview", {"status": status, "body": overview})

    # H4: Profile
    status, profile = request("GET", f"/business/{business_id}/profile", token=token)
    results.append(assert_ok("GET profile", status, 200))

    status, profile_upd = request(
        "PUT",
        f"/business/{business_id}/profile",
        token=token,
        body={
            "name": profile["name"],
            "address": "24 Galle Road",
            "city": "Colombo",
            "district": "Colombo",
            "phone": "+94 77 123 4567",
            "googleMapsUrl": "https://maps.google.com",
        },
    )
    results.append(assert_ok("PUT profile", status, 200))

    # H5: Services + categories CRUD
    status, categories = request("GET", f"/business/{business_id}/services/categories", token=token)
    results.append(assert_ok("GET categories", status, 200))

    status, new_cat = request(
        "POST",
        f"/business/{business_id}/services/categories",
        token=token,
        body={"name": "Electrical Test"},
    )
    results.append(assert_ok("POST category", status, 201))
    cat_id = new_cat["id"]

    status, services = request("GET", f"/business/{business_id}/services", token=token)
    results.append(assert_ok("GET services", status, 200))

    status, new_svc = request(
        "POST",
        f"/business/{business_id}/services",
        token=token,
        body={
            "name": "Battery check",
            "categoryId": cat_id,
            "durationMin": 30,
            "priceMin": 2500,
            "priceMax": 4500,
            "includes": ["Voltage test", "Terminal clean"],
        },
    )
    results.append(assert_ok("POST service", status, 201))
    svc_id = new_svc["id"]

    status, svc_get = request("GET", f"/business/{business_id}/services/{svc_id}", token=token)
    results.append(assert_ok("GET service by id", status, 200))

    status, svc_upd = request(
        "PUT",
        f"/business/{business_id}/services/{svc_id}",
        token=token,
        body={
            "name": "Battery check (updated)",
            "categoryId": cat_id,
            "durationMin": 45,
            "priceMin": 3000,
            "priceMax": 5000,
            "includes": ["Voltage test"],
        },
    )
    results.append(assert_ok("PUT service", status, 200))

    # H6: Clients CRUD
    status, clients = request("GET", f"/business/{business_id}/clients", token=token)
    results.append(assert_ok("GET clients", status, 200))

    status, new_client = request(
        "POST",
        f"/business/{business_id}/clients",
        token=token,
        body={
            "name": "Test Client",
            "email": "testclient@example.com",
            "phone": "+94 77 999 8888",
            "vehicles": [{"make": "Honda", "model": "Fit", "registration": "TEST-9999"}],
        },
    )
    results.append(assert_ok("POST client", status, 201))
    client_id = new_client["id"]

    status, _ = request("GET", f"/business/{business_id}/clients/{client_id}", token=token)
    results.append(assert_ok("GET client by id", status, 200))

    status, _ = request(
        "PUT",
        f"/business/{business_id}/clients/{client_id}",
        token=token,
        body={
            "name": "Test Client Updated",
            "email": "testclient@example.com",
            "phone": "+94 77 999 8888",
            "vehicles": [{"make": "Honda", "model": "Fit", "registration": "TEST-9999"}],
        },
    )
    results.append(assert_ok("PUT client", status, 200))

    status, _ = request("PATCH", f"/business/{business_id}/clients/{client_id}/block", token=token)
    results.append(assert_ok("PATCH block client", status, 204))

    status, _ = request("PATCH", f"/business/{business_id}/clients/{client_id}/unblock", token=token)
    results.append(assert_ok("PATCH unblock client", status, 204))

    # H7: Appointments CRUD
    start = datetime.now(timezone.utc) + timedelta(days=2)
    end = start + timedelta(hours=1)
    status, appts = request("GET", f"/business/{business_id}/appointments", token=token)
    results.append(assert_ok("GET appointments", status, 200))

    status, new_appt = request(
        "POST",
        f"/business/{business_id}/appointments",
        token=token,
        body={
            "clientId": client_id,
            "serviceId": svc_id,
            "staffName": "Kasun Silva",
            "vehicleLabel": "Honda Fit · TEST-9999",
            "startAtUtc": start.isoformat().replace("+00:00", "Z"),
            "endAtUtc": end.isoformat().replace("+00:00", "Z"),
            "notes": "API test appointment",
            "price": 3500,
        },
    )
    results.append(assert_ok("POST appointment", status, 201))
    appt_id = new_appt["id"]

    status, _ = request("GET", f"/business/{business_id}/appointments/{appt_id}", token=token)
    results.append(assert_ok("GET appointment by id", status, 200))

    status, _ = request(
        "PUT",
        f"/business/{business_id}/appointments/{appt_id}",
        token=token,
        body={
            "clientId": client_id,
            "serviceId": svc_id,
            "staffName": "Amaya Jay",
            "vehicleLabel": "Honda Fit · TEST-9999",
            "startAtUtc": start.isoformat().replace("+00:00", "Z"),
            "endAtUtc": end.isoformat().replace("+00:00", "Z"),
            "notes": "Updated appointment",
            "price": 4000,
        },
    )
    results.append(assert_ok("PUT appointment", status, 200))

    status, _ = request(
        "PATCH",
        f"/business/{business_id}/appointments/{appt_id}/status",
        token=token,
        body={"status": "Confirmed"},
    )
    results.append(assert_ok("PATCH appointment status", status, 204))

    # H8: Quotes CRUD
    status, quotes = request("GET", f"/business/{business_id}/quotes", token=token)
    results.append(assert_ok("GET quotes", status, 200))

    status, new_quote = request(
        "POST",
        f"/business/{business_id}/quotes",
        token=token,
        body={
            "clientId": client_id,
            "vehicleLabel": "Honda Fit · TEST-9999",
            "description": "Need AC gas refill and leak check",
            "bidAmount": 12000,
            "estimateMin": 10000,
            "estimateMax": 15000,
            "lineItems": [
                {"description": "AC diagnosis", "quantity": 1, "unitPrice": 3500},
                {"description": "Gas refill", "quantity": 1, "unitPrice": 8500},
            ],
        },
    )
    results.append(assert_ok("POST quote", status, 201))
    quote_id = new_quote["id"]

    status, _ = request("GET", f"/business/{business_id}/quotes/{quote_id}", token=token)
    results.append(assert_ok("GET quote by id", status, 200))

    status, _ = request(
        "PUT",
        f"/business/{business_id}/quotes/{quote_id}",
        token=token,
        body={
            "clientId": client_id,
            "vehicleLabel": "Honda Fit · TEST-9999",
            "description": "Updated AC quote",
            "bidAmount": 13000,
            "estimateMin": 11000,
            "estimateMax": 16000,
            "lineItems": [{"description": "AC package", "quantity": 1, "unitPrice": 13000}],
        },
    )
    results.append(assert_ok("PUT quote", status, 200))

    status, _ = request(
        "PATCH",
        f"/business/{business_id}/quotes/{quote_id}/status",
        token=token,
        body={"status": "Sent"},
    )
    results.append(assert_ok("PATCH quote status", status, 204))

    # H9: Reports
    status, sales = request("GET", f"/business/{business_id}/reports/sales?days=30", token=token)
    results.append(assert_ok("GET reports/sales", status, 200))

    status, appt_report = request("GET", f"/business/{business_id}/reports/appointments", token=token)
    results.append(assert_ok("GET reports/appointments", status, 200))
    log("H9", "reports", {"salesPoints": len(sales) if isinstance(sales, list) else 0, "apptReport": appt_report})

    # Cleanup deletes
    status, _ = request("DELETE", f"/business/{business_id}/quotes/{quote_id}", token=token)
    results.append(assert_ok("DELETE quote", status, 204))

    status, _ = request("DELETE", f"/business/{business_id}/appointments/{appt_id}", token=token)
    results.append(assert_ok("DELETE appointment", status, 204))

    status, _ = request("DELETE", f"/business/{business_id}/clients/{client_id}", token=token)
    results.append(assert_ok("DELETE client", status, 204))

    status, _ = request("DELETE", f"/business/{business_id}/services/{svc_id}", token=token)
    results.append(assert_ok("DELETE service", status, 204))

    # H10: Unauthorized without token
    status, _ = request("GET", f"/business/{business_id}/clients")
    results.append(assert_ok("GET clients without token (401)", status, 401))

    passed = sum(1 for r in results if r)
    failed = sum(1 for r in results if not r)
    log("SUMMARY", "test_complete", {"passed": passed, "failed": failed, "total": len(results)})
    print(f"\n=== API Test Summary: {passed}/{len(results)} passed, {failed} failed ===")
    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()
