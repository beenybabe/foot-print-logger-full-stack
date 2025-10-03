# 🌍 Footprint Logger

Footprint Logger is a web app that helps users track their carbon footprint, see weekly totals, and compare with others on a leaderboard.

---

## 🚀 Features
- Log daily activities and their CO₂ emissions
- View your **weekly totals**
- See a **leaderboard of the 3 lowest-carbon users**
- Chart.js data visualization
- Tips on reducing carbon footprint

---

## 🛠️ Requirements
- [Node.js](https://nodejs.org/) >= 16
- [MongoDB](https://www.mongodb.com/) (local or Atlas)

Optional (for containerized setup):
- [Docker](https://www.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)

---

## 🔧 Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/footprint-logger.git
   cd footprint-logger

## 2. Install dependencies

npm install


## 2.Set environment variables
Create a .env file in the project root:

PORT=3000
MONGO_URI=mongodb://localhost:27017/footprintlogger
SESSION_SECRET=yourSecretKey

## 3.Run the app

npm start


Visit 👉 http://localhost:3000

🐳 Run with Docker

## 1. Build and start containers

docker-compose up --build


This will:

Run the Node.js app in one container

Run MongoDB in another container

## 2.Visit the app
http://localhost:3000

## 3.Stop containers

docker-compose down

📂 Project Structure
footprint-logger/
│── models/          # Mongoose models
│── routes/          # Express routes
│── views/           # EJS templates
│── public/          # CSS, JS, client assets
│── server.js        # App entry point
│── Dockerfile       # App container
│── docker-compose.yml
│── README.md

📝 Future Improvements

OAuth login (Google/GitHub)

More detailed activity categories

Personalized tips

👨‍💻 Contributing

Pull requests are welcome!
For major changes, please open an issue first to discuss what you’d like to change.

📜 License

MIT