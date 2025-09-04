const mongodb = require("mongodb")

// This must be called in middleware
async function mongoDBInit(object){
    const connection = await (new mongodb.MongoClient("mongodb://localhost:27017")).connect()
    const DB = connection.db("Isysway")
    object.accounts = DB.collection("Accounts")
    object.studentquizzinfo = DB.collection("studentQuizzInfo"),
    object.quizzes = DB.collection("Quizzes")
    object.signoutedjwts = DB.collection("SignoutedJWTS")
    object.admin = DB.collection("Admin")
}

module.exports = mongoDBInit