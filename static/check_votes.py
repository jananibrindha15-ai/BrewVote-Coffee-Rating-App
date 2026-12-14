
import requests
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE_URL = "http://127.0.0.1:5000"
TOTAL_VOTES = 100


def get_items():
    response = requests.get(f"{BASE_URL}/items", timeout=30)
    response.raise_for_status()
    return response.json()


def cast_vote(item_id):
    response = requests.post(
        f"{BASE_URL}/items/{item_id}/vote",
        timeout=60
    )
    response.raise_for_status()
    return response.json()


def run_tests():
    print("\n===== BREWVOTE CHECKER =====")

    # Test 1: Server connection
    response = requests.get(f"{BASE_URL}/items", timeout=10)
    assert response.status_code == 200
    print("PASS: Server connection")

    # Test 2: GET items
    items = response.json()
    assert len(items) > 0
    print("PASS: GET /items")

    # Test 3: Unknown ID
    response = requests.post(
        f"{BASE_URL}/items/999999/vote",
        timeout=10
    )
    assert response.status_code == 404
    print("PASS: Unknown ID returns 404")

    # Test 4: Concurrent votes
    first_item = items[0]
    item_id = first_item["id"]
    original_votes = first_item["votes"]

    print(f"\nSending {TOTAL_VOTES} simultaneous votes...")

    with ThreadPoolExecutor(max_workers=20) as executor:
        futures = [
            executor.submit(cast_vote, item_id)
            for _ in range(TOTAL_VOTES)
        ]

        for future in as_completed(futures):
            future.result()

    updated_items = get_items()
    updated_item = next(
        item for item in updated_items
        if item["id"] == item_id
    )

    expected = original_votes + TOTAL_VOTES
    actual = updated_item["votes"]

    print("Expected votes:", expected)
    print("Actual votes:", actual)

    assert actual == expected
    print("PASS: All 100 concurrent votes counted correctly")

    # Test 5: Database persistence
    print("\nRestart the Flask server to check persistence.")
    input("After restarting Flask, press ENTER...")

    after_restart = get_items()
    persisted_item = next(
        item for item in after_restart
        if item["id"] == item_id
    )

    assert persisted_item["votes"] == expected
    print("PASS: Votes persisted after restart")

    print("\nALL TESTS PASSED!")


if __name__ == "__main__":
    run_tests()
