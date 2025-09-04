const express = require("express")
const cors = require("cors")

// Pre Server Configuration modules (MongoDB and Authorization) 
const InitMongoDB = require("./Server_components/MongoDBInit.js")
const Authorisation = require("./Server_components/AuthoriseV1.js")

// Library for REST APIs
const StudentAPI = require("./StudentAPIV1/StudentAPIV1.js")
const AdminAPI = require("./AdminAPIV1/AdminAPIV1.js")

// Configuring .env file (Environment variebles) 
require("dotenv").config({path:"./Server_components/.env"})

const server = express()

// Mongodb collection objects will be placed within object for acces database
let DB = {}

// Setup MongoDB connection
InitMongoDB(DB)

server.use(cors())  
server.use(express.static("./Course_Logos"))
server.use((rq,rs,next)=>{
   try{
     rq.accounts = DB.accounts
     rq.studentquizzinfo = DB.studentquizzinfo
     rq.quizzes = DB.quizzes
     rq.signoutedjwts = DB.signoutedjwts
     rq.admin = DB.admin
     next()
   }
   catch(e){
     throw new Error("ERROR")
   }
})

// Server Authorization
server.use(Authorisation)

// Parse incomming data (If JSON text data then convert it into JS object and add body property with data JS object in request object) 
server.use(express.json())


// Student REST API v1

server.post("/quizz/account/signup",StudentAPI.SignUp)
server.post("/quizz/account/signin",StudentAPI.SignIn)
server.post("/quizz/account/signout",StudentAPI.SignOut)
server.post("/quizz/account/forgetpassword",StudentAPI.ForgetPassword)
server.post("/quizz/account/changepassword",StudentAPI.ChangePassword)
server.get("/quizz/courses",StudentAPI.Courses)
server.get("/quizz/studentquizzinfo",StudentAPI.QuizzStatus)
server.get("/quizz/questions",StudentAPI.Questions)
server.post("/quizz/submitanswer",StudentAPI.SubmitAnswer)

// Admin REST v1

server.post("/admin/signin",AdminAPI.Signin)
server.post("/admin/signout",AdminAPI.SignOut)
server.put("/admin/changekey",AdminAPI.ChangeKey)
server.get("/admin/key",AdminAPI.GetKey)

server.post("/admin/addstudent",AdminAPI.AddStudent)
server.put("/admin/updatestudentaccount",AdminAPI.UpdateStudentAccount)
server.delete("/admin/deletestudentaccount",AdminAPI.DeleteStudentAccount)
server.get("/admin/students",AdminAPI.getStudents)

server.get("/admin/courses",AdminAPI.Courses)
server.post("/admin/course/uploadcourse",AdminAPI.UploadCourse)
server.put("/admin/course/updatecourselogo",AdminAPI.UpdateCourseLogo)
server.put("/admin/course/updatecourse",AdminAPI.UpdateCourse)
server.delete("/admin/course/deletecourse",AdminAPI.DeleteCourse)

server.post("/admin/course/quizz/addquizz",AdminAPI.AddQuizz)
server.put("/admin/course/quizz/updatequizz",AdminAPI.UpdateQuizz)
server.delete("/admin/course/quizz/deletequizz",AdminAPI.DeleteQuizz)
server.get("/admin/course/quizz/quizzes",AdminAPI.Quizzes)

server.post("/admin/course/quizz/question/addquestion",AdminAPI.AddQuestion)
server.put("/admin/course/quizz/question/updatequestion",AdminAPI.UpdateQuestion)
server.delete("/admin/course/quizz/question/deletequestion",AdminAPI.DeleteQuestion)
server.get("/admin/course/quizz/question/questions",AdminAPI.Questions)

// Error handling middleware
server.use((er,rq,rs,next)=>{
   console.log(er.message)
   rs.send({data:"SERVER_ERROR"})
})


// Start server (Start listening on specified IP_ADDRESS:PORT, default IP: 127.0.0.1 (localhost))
server.listen(7000,(er)=>{console.log("\nServer started listening...!")})