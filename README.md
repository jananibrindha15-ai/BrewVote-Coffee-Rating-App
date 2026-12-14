# BrewVote – Coffee Rating Application ☕

BrewVote is a coffee rating web application where users can explore different coffee varieties and vote for their favourites.

## ✨ Features
- Display multiple coffee varieties.
- Vote for your favourite coffee.
- Live vote count updates.
- Automatically sort coffees based on votes.
- Highlight the leading coffee.
- Animated coffee cup that fills as you scroll.
- Responsive and interactive user interface.
- SQLite database for persistent vote storage.

## 🛠️ Technologies Used
- Python
- Flask
- SQLite
- HTML
- CSS
- JavaScript

## 🚀 How to Run

1. Clone this repository:
   ```bash
   git clone YOUR_GITHUB_REPOSITORY_URL
   ```

2. Navigate to the project folder:
   ```bash
   cd starter
   ```

3. Create a virtual environment:
   ```bash
   py -m venv .venv
   ```

4. Activate the environment:
   ```powershell
   .\.venv\Scripts\Activate.ps1
   ```

5. Install dependencies:
   ```bash
   py -m pip install -r requirements.txt
   ```

6. Start the application:
   ```bash
   py app.py
   ```

7. Open your browser:
   `http://127.0.0.1:5000`

## 🧪 Testing
Run the vote checker using:

```bash
py check_votes.py
```

The checker verifies server connectivity, voting, unknown coffee IDs, concurrent votes, and vote persistence after restarting the server.

## 👩‍💻 Project
**BrewVote – Scroll to Brew**

A fun and interactive way to discover and vote for your favourite coffee!
