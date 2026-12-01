# ChessMaster

ChessMaster is a browser-based chess application with local play-against-computer and authenticated online multiplayer modes. The frontend uses HTML, CSS and JavaScript modules; the backend uses Node.js, Express, MongoDB/Mongoose and Socket.IO.

This project is a comprehensive Chess game application featuring both two-player and play-with-computer modes.

Description
This project is a comprehensive chess game application developed using modern web technologies. The frontend is built with JavaScript to provide an interactive and engaging user experience. The backend is powered by the Express.js framework and Node.js, ensuring a fast and scalable server environment.

For data storage, we utilize MongoDB, which allows for flexible and efficient handling of game data. The application supports all standard chess rules and provides a clean, intuitive interface for users to play against each other or against the computer.

Features
Interactive User Interface: A beautifully designed frontend that offers an immersive chess-playing experience.
Real-Time Gameplay: Seamless real-time updates during the game, ensuring smooth interaction between players.
Scalability: A backend built with Node.js and Express.js that can handle multiple concurrent users efficiently




Installation
Frontend Setup (register.html using live server)
Clone this repository:

Start register.html file using live server:

After cloning the repository, navigate to the directory where register.html is located.
Use a live server extension in your preferred code editor (such as Visual Studio Code) or start a live server from the terminal.
Backend Setup

Install MongoDB:

Install MongoDB on your computer by following the instructions specific to your operating system:

For macOS and Linux, you can use Homebrew:

brew install mongodb-community
For Windows, download the MongoDB installer from the official MongoDB website and follow the installation instructions.

Open terminal in the root folder of the backend repository and follow these steps:

Install all the required packages:

npm install
Start the server:

npm run dev
Usage
Once the application is set up:

Create an account:

Access register.html and create an account with your details.
Play with another person:

Login using your credentials.
Click on "Create new Game" to generate a game ID.
Share this game ID with another player to start a game together.
Play with the computer:

Simply click on the "Play with Computer" option to start a game against the computer.