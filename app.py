
from flask import Flask, render_template, jsonify
import sqlite3
from pathlib import Path
from contextlib import closing

app = Flask(__name__)

DATABASE = Path(__file__).resolve().parent / "coffee.db"


def get_db_connection():
    return sqlite3.connect(str(DATABASE), timeout=30)


def initialize_database():
    with closing(get_db_connection()) as conn:
        with conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS items (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    votes INTEGER NOT NULL DEFAULT 0
                )
            """)

            count = conn.execute(
                "SELECT COUNT(*) FROM items"
            ).fetchone()[0]

            if count == 0:
                coffees = [
                    ("Espresso", 0),
                    ("Cappuccino", 0),
                    ("Latte", 0),
                    ("Mocha", 0),
                    ("Americano", 0),
                    ("Macchiato", 0)
                ]

                conn.executemany(
                    "INSERT INTO items (name, votes) VALUES (?, ?)",
                    coffees
                )


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/items", methods=["GET"])
def get_items():
    with closing(get_db_connection()) as conn:
        conn.row_factory = sqlite3.Row

        items = conn.execute("""
            SELECT id, name, votes
            FROM items
            ORDER BY votes DESC, id ASC
        """).fetchall()

        return jsonify([dict(item) for item in items])


@app.route("/items/<int:item_id>/vote", methods=["POST"])
def vote_item(item_id):
    with closing(get_db_connection()) as conn:
        conn.row_factory = sqlite3.Row

        with conn:
            cursor = conn.execute("""
                UPDATE items
                SET votes = votes + 1
                WHERE id = ?
            """, (item_id,))

            if cursor.rowcount == 0:
                return jsonify({
                    "success": False,
                    "error": "Coffee not found"
                }), 404

            item = conn.execute("""
                SELECT id, name, votes
                FROM items
                WHERE id = ?
            """, (item_id,)).fetchone()

            updated_item = dict(item)

    return jsonify({
        "success": True,
        **updated_item,
        "item": updated_item
    })


initialize_database()


if __name__ == "__main__":
    app.run(debug=True, threaded=True)
