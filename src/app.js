import express from "express";
import("./firebase.js");
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { Server } from "socket.io";
import { initializeApp } from "firebase/app";
import {
  getDatabase,
  ref,
  set,
  onValue,
  get,
  child,
  push,
} from "firebase/database";
import { log } from "console";

const app = express();
const port = 3000;
const server = createServer(app);
const io = new Server(server);

app.set("view engine", "hbs");
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicDirectoryPath = path.join(__dirname, "../public");
app.use(express.static(publicDirectoryPath));

// Import the functions you need from the SDKs you need

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBWTjzL3L6fEl2Va17WaOQYDdpsZkh62Jo",
  authDomain: "smarthome-26b00.firebaseapp.com",
  projectId: "smarthome-26b00",
  storageBucket: "smarthome-26b00.firebasestorage.app",
  messagingSenderId: "476590010698",
  appId: "1:476590010698:web:e977c2401c4bf5ef0c91b3",
  databaseURL: "https://smarthome-f13d6-default-rtdb.firebaseio.com/",
};

// Initialize Firebase
const appDatabase = initializeApp(firebaseConfig);
const db = getDatabase(appDatabase);
const dbRef = ref(getDatabase());

const alarmRef = ref(db, "alarm/");
onValue(alarmRef, (snapshot) => {
  let dataAlarm = snapshot.val();

  get(child(dbRef, "insideHome/")).then((snapshot) => {
    if (snapshot.exists()) {
      if (!snapshot.val()) {
        io.emit("alarm", dataAlarm);

        //Cuando los componentes den la señal se tiene que mandar a la base de datos un true en alarm y despues un false
      }
    }
  });
});

app.use(express.json()); // Para leer JSON del cuerpo del request

// Ruta para escribir en insideHome/
app.post("/set-inside-home", (req, res) => {
  const { value } = req.body; // El valor booleano

  if (typeof value !== "boolean") {
    return res.status(400).json({ error: "Se requiere un valor booleano." });
  }

  set(ref(db, "insideHome/"), value)
    .then(() => {
      res.json({ message: "Valor actualizado correctamente." });
    })
    .catch((error) => {
      console.error("Error al escribir en Firebase:", error);
      res.status(500).json({ error: "Error al escribir en Firebase." });
    });
});

//Ruta para escribir data
app.post("/set-data", (req, res) => {
  const { value } = req.body; // data
  console.log(value);
  get(child(dbRef, "insideHome/")).then((snapshot) => {
    if (snapshot.exists()) {
      if (!snapshot.val()) {
        push(ref(db, "data/"), {
          dia: value.dia,
          hora: value.hora,
          msg: value.msg,
        })
          .then(() => {
            res.json({ message: "Valor actualizado correctamente." });
          })
          .catch((error) => {
            console.error("Error al escribir en Firebase:", error);
            res.status(500).json({ error: "Error al escribir en Firebase." });
          });
      }
    }
  });
});
app.get("", async (req, res) => {
  try {
    const dbRef = ref(db);

    // Run both requests in parallel (more efficient)
    const [snapshot1, snapshot2] = await Promise.all([
      get(child(dbRef, "data/")),
      get(child(dbRef, "insideHome/")),
    ]);

    const data = snapshot1.exists() ? Object.values(snapshot1.val()) : [];

    const insideHome = snapshot2.exists() ? snapshot2.val() : {};
    console.log(data);

    res.render("home", { data, insideHome });
  } catch (error) {
    console.error("Error al obtener datos:", error);
    res.status(500).send("Error al obtener datos desde Firebase");
  }
});
io.on("connection", (socket) => {
  console.log("a user connected");
});
server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
