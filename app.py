from flask import Flask, render_template, request
from markupsafe import escape

app = Flask(__name__)

@app.route("/")
def index():
    # Lấy tên từ URL, ví dụ: /?name=Minh
    raw_name = request.args.get("name", "Người đặc biệt").strip()
    name = escape(raw_name[:40] or "Người đặc biệt")
    return render_template("index.html", birthday_name=name)

if __name__ == "__main__":
    app.run(debug=True)
