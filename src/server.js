import express from "express";
import cors from "cors";
import PinoHttp from "pino-http";
import {readFile} from "node:fs/promises";
import {resolve} from "node:path";
import "dotenv/config";

const contactsPath = resolve("src", "data", "contacts.json");

const app = express(); // app - об'єкт, який будет обслуговувати HTTP-запити

const getContacts = async ()=> JSON.parse(await readFile(contactsPath, "utf-8"));

// app.use((req, res, next)=> {
//   console.log("First middleware");
//   next();
// })

// app.use((req, res, next)=> {
//   console.log("Second middleware");
//   next();
// })

app.use(cors());
app.use(express.json());
const logger =PinoHttp({
  transport: {
    target: "pino-pretty",
    options: {
      colorize: true,
      translateTime: "HH:MM:ss",
      ignore: "pid,hostname",
      hideObject: true,
      messageFormat: "{req.method} {req.url} {res.statusCode} - {responseTime}ms"
    }
  }
})
app.use(logger);
// app.use(cors({
//   origin: 'http://localhost:3000'
// }));
// const corsMiddleware = cors();
// app.use(corsMiddleware)
// app.use((req, res, next)=> {
//   res.setHeader("Access-Control-Allow-Origin", '*');
//   next();
// })

app.get("/", (request, response)=> {
  console.log(request.method);
  console.log(request.url);
  console.log(request.headers);

  response.send("<h1>Home page</h1>");
  console.log("After send response");
})

app.get("/contacts", async (req, res)=> {
  const contacts = await getContacts();
  res.json(contacts);
})

app.get("/contacts/:id", async (req, res)=> {
  const {id} = req.params;
  const contacts = await getContacts();
  const contact = contacts.find(item => item.id === id);
  if(!contact) {
    return res.status(404).json({
      message: `Contact with id=${id} not found`
    })
  }
  res.json(contact);
})

app.use((req, res)=> {
  res.status(404).json({
    message: `${req.method} ${req.url} not found`
  })
})

app.use((error, req, res, next)=> {
  res.status(500).json({
    message: error.message
  })
})
console.log(process.env.NODE_ENV)
const port = Number(process.env.PORT) || 3030;

app.listen(port, ()=> console.log(`Server running on port ${port}`));
