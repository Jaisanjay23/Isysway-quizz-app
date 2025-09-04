// Admin API Functions version 1

const busboy = require("busboy")
const cuid = require("cuid")
const jwt = require("jsonwebtoken")

// Admin Authentication and password manage
async function Signin(rq,rs){
 
   const receivedKey = rq.body.key
   const ADMIN_KEY = (await rq.admin.find().toArray())[0].ADMIN_KEY

   if(receivedKey === ADMIN_KEY){
     const TOKEN = jwt.sign({person_type:"ADMIN"},process.env.JWT_SECRET,{expiresIn:"3h"})
     rs.send({data:TOKEN})
   }
   else{
    rs.send({data:"INVALID_KEY"})
   }
}


// POST
async function SignOut(rq,rs){
   try{

    const TOKEN = rq.headers.authorization.split(" ")[1]
    let IsLoggedOut = (await rq.signoutedjwts.updateMany({},{
       $push:{
         JWTs:TOKEN
       }
     })).modifiedCount === 1

    rs.send({data:IsLoggedOut})
   }
   catch(e){
       throw new Error("ERROR")
   }
}

async function ChangeKey(rq,rs){
    let Ischanged = (await rq.admin.updateOne({ADMIN_KEY:rq.body.oldkey},{
      $set:{
        ADMIN_KEY:rq.body.newkey
      }
     })).modifiedCount === 1

    rs.send({data:Ischanged ? rq.body.newkey : false})
}

async function GetKey(rq,rs){
   let admin = await rq.admin.find({}).toArray()
   if(admin !== null){
     rs.send({data:admin[0].ADMIN_KEY})
   }
   else{
     rs.send({data:"NO_ADMIN_THERE"})
   }
}
// Student management

// POST
async function AddStudent(rq,rs){
   let email = (await rq.accounts.findOne({email:rq.body.email})) === null
   let pass = (await rq.accounts.findOne({password:rq.body.password})) === null

   if(email && pass){
      try{
        await rq.accounts.insertOne({
           username:rq.body.usrnm,
           email:rq.body.email,
           password:rq.body.password,
           department:rq.body.dept,
           class:rq.body.class,
           section:rq.body.section
         })

         let courses = await rq.quizzes.find({},{projection:{_id:0,course_id:1,quizzes:1}}).toArray()
         let quizzstatus = []


         for(let course of courses){
            
            let StudentQuizzDetails = []
            for(let quizz of course.quizzes){
              StudentQuizzDetails.push({
                 quizzID:quizz.quizz_id,
                 score:0,
                 completed:false
              })
            }
            quizzstatus.push({
               courseID:course.course_id,
               quizzes:StudentQuizzDetails
            })
         }
         
         await rq.studentquizzinfo.insertOne({
           student_email:rq.body.email,
           quizzes_status:quizzstatus
         })

         rs.send({data:{
           email:rq.body.email,
           password:rq.body.password
         }})
      }
      catch{
         throw new Error("ERROR")
      }
   }
   else{
     rs.send({data:"ALREADY_EXIST"})
   }
}

// PUT
async function UpdateStudentAccount(rq,rs){
  try{

     let account = await rq.accounts.findOne({email:rq.body.oldemail})
     let email = (await rq.accounts.findOne({email:rq.body.email})) === null
     let pass = (await rq.accounts.findOne({password:rq.body.password})) === null

      if(account !== null){
        if(email && pass){
          let isUpdated = (await rq.accounts.updateOne({email:rq.body.oldemail},{
            $set:{
              username:rq.body.usrnm,
              email:rq.body.email,
              password:rq.body.password,
              department:rq.body.dept,
              class:rq.body.class,
              section:rq.body.section
          }})).modifiedCount === 1
        
           let isStatusEmailUpdated = (await rq.studentquizzinfo.updateOne({
            student_email:rq.body.oldemail
           },{
            $set:{
              student_email:rq.body.email
            }
           })).modifiedCount === 1
           if(isUpdated && isStatusEmailUpdated){
              rs.send({data:true}) 
           }
           else{
            rs.send({data:false})
           }
        }
        else{
          rs.send({data:"EXIST"})
        }
      }
      else{
        rs.send({data:"UNKNOWN_ACCOUNT"})
      }
  }
  catch{
      throw new Error("ERROR")
  }
   
}

//DELETE
async function DeleteStudentAccount(rq,rs) {
    try{
      let account = (await rq.accounts.findOne({email:rq.body.email}))

      if(account !== null){
         let isDeleted = (await rq.accounts.deleteOne({email:rq.body.email})).deletedCount === 1
         let isStudentquizzstatusDeleted = (await rq.studentquizzinfo.deleteOne({student_email:rq.body.email})).deletedCount === 1

         if(isDeleted && isStudentquizzstatusDeleted){
           rs.send({data:true})
         }
         else{
          rs.send({data:false})
         }
      }
      else{
        rs.send({data:"NO_ACCOUNT_FOUND"})
      }
    }
    catch{
       throw new Error("ERROR")
    }
}

// GET
async function getStudents(rq,rs){
   try{
       let students = await rq.accounts.find({},{projection:{_id:0,OTP:0}}).toArray()
       rs.send({data:students})
   }
   catch{
    throw new Error("ERROR")
   }
}

// Course management

// GET
async function Courses(rq,rs){
   try{
     let Quizzes = await rq.quizzes.find({},{projection:{_id:0,logo:1,course:1,course_id:1}}).toArray()
     rs.send({data:Quizzes})
   }
   catch(e){
     throw new Error("ERROR")
   }
} 

// POST
async function UploadCourse(rq,rs){
   try{
     const COURSE_ID = cuid()
     let isUploadedAndCourseNameSuccess = []

     let course = {}
     
     let fls = require("fs")
     let busb = busboy({headers:rq.headers})
     
     busb.on("file",(name,file,finfo)=>{
        
      try{
         if(finfo.mimeType === "image/png"){
             file.pipe(fls.createWriteStream("./Course_Logos/" + COURSE_ID + ".png"))
             course.logo = process.env.SERVER_ORIGIN + "/" + COURSE_ID + ".png"
             isUploadedAndCourseNameSuccess.push(true)
         }
         else{
             rs.send({data:"UNKNOWN_IMAGE_FILE_FORMAT"})
         }
      }
      catch{
         throw new Error("ERROR")
      }
        
     })

     busb.on("field",(name,value)=>{
       course.course = value
       isUploadedAndCourseNameSuccess.push(true)
     })
     
     busb.on("finish",async()=>{
           if(isUploadedAndCourseNameSuccess.every((v)=>v == true)){
              course.course_id = COURSE_ID
              course.quizzes = []
              await rq.quizzes.insertOne(course)
              rs.send({data:true})
           }
           else{
              rs.send({data:"SOMETHING_WENT_WRONG"})
           }
     })

      rq.pipe(busb)
    }
    catch{
       throw new Error("ERROR")
    }
  }    

// PUT
async function UpdateCourseLogo(rq,rs){
    try{
     const COURSE_ID = rq.query.course_id
     let isUploaded = false

     let course = {}
     
     let busb = busboy({headers:rq.headers})
     
     busb.on("file",async(name,file,finfo)=>{
        
      try{
         let course = await rq.quizzes.findOne({course_id:COURSE_ID})
         if(course !== null){
           if(finfo.mimeType === "image/png"){
             let fls = require("fs")
             fls.unlink("./Course_Logos/"+COURSE_ID+".png",(error)=>{

             if(!error){  // error || null . now null return false and error returs true. so IF FALSE THEN GO (so !error)
                file.pipe(fls.createWriteStream("./Course_Logos/" + COURSE_ID + ".png"))
                course.logo = process.env.SERVER_ORIGIN + "/" + COURSE_ID + ".png"
                isUploaded = true
             }
             else{
                rs.send({data:"IMAGE_DELETION_FAILED"})
             }
                
             })
           }
           else{
              rs.send({data:"UNKNOWN_IMAGE_FILE_FORMAT"})
           }
         }
         else{
          rs.send({data:"NO_COURSE_FOUND"})
         }
      }
      catch(e){
         console.log(e.message)
         throw new Error("ERROR")
      }
        
     })
     
     busb.on("finish",async()=>{
           if(isUploaded){
              course.course_id = COURSE_ID
              course.quizzes = []
              let isUpdated = (await rq.quizzes.updateOne({course_id:COURSE_ID},{
                $set:{
                  logo:process.env.SERVER_ORIGIN + "/" + COURSE_ID + ".png"
                }
              })).modifiedCount === 1
              rs.send({data:isUpdated})
           }
           else{
              rs.send({data:"SOMETHING_WENT_WRONG"})
           }
     })

      rq.pipe(busb)
    }
    catch{
       throw new Error("ERROR")
    }
}

// PUT
async function UpdateCourse(rq,rs){
  const name = rq.body.course_name
 
  let course = await rq.quizzes.findOne({course_id:rq.body.course_id})

  if(course !== null){
    let isUpdated = (await rq.quizzes.updateOne({course_id:rq.body.course_id},{
      $set:{
        course:name
      }
    })).modifiedCount === 1

    rs.send({data:isUpdated})
  }
  else{
    rs.send({data:"NO_COURSE_FOUND"})
  }
}

// DELETE
async function DeleteCourse(rq,rs){
   let course = await rq.quizzes.findOne({course_id:rq.body.course_id})
   let fs = require("fs")

   if(course !== null){
     let isDeleted = (await rq.quizzes.deleteOne({course_id:rq.body.course_id})).deletedCount === 1
     
     fs.unlink(("./Course_Logos/" + rq.body.course_id + ".png"),(e)=>{
         let isLogoDeleted = false
         if(!e){
           isLogoDeleted = true
         }
         
         if(isDeleted){
          
             rs.send({data:true})
         }
         else{
          rs.send({data:false})
         }
     })
   }
   else{
     rs.send({data:"NO_COURSE_FOUND"})
   }
}

// Quizz management

// POST
async function AddQuizz(rq,rs){
   let course = await rq.quizzes.findOne({course_id:rq.body.course_id})
   
   if(course !== null){
     let added = (await rq.quizzes.updateOne({course_id:rq.body.course_id},{
       $push:{
        quizzes:{
          quizz_id:cuid(),
          title:rq.body.title,
          mark:parseInt(rq.body.mark),
          quizz:[]
        }
       }
     })).modifiedCount === 1

     rs.send({data:added})
   }
   else{
     rs.send({data:"NO_COURSE_FOUND"})
   }
}

// PUT
async function UpdateQuizz(rq,rs){
   let course = await rq.quizzes.findOne({course_id:rq.body.course_id})
   
   if(course !== null){
     let added = (await rq.quizzes.updateOne({course_id:rq.body.course_id},{
       $set:{
        "quizzes.$[quizz].title":rq.body.title,
        "quizzes.$[quizz].mark": rq.body.mark
       }
     },{arrayFilters:[
      {
        "quizz.quizz_id":rq.body.quizz_id
      }
     ]})).modifiedCount === 1

     rs.send({data:added})
   }
   else{
     rs.send({data:"NO_COURSE_FOUND"})
   }
}

// DELETE
async function DeleteQuizz(rq,rs){
   let course = await rq.quizzes.findOne({course_id:rq.body.course_id})
   
   if(course !== null){
     let deleted = (await rq.quizzes.updateOne({course_id:rq.body.course_id},{
       $pull:{
         quizzes:{
             quizz_id:rq.body.quizz_id
         }
       }
     })).modifiedCount === 1

     rs.send({data:deleted})
   }
   else{
     rs.send({data:"NO_COURSE_FOUND"})
   }
}

// GET
async function Quizzes(rq,rs){
  let course = await rq.quizzes.findOne({course_id:rq.query.course_id})

  if(course !== null){
      let quizzes = []

      for(let quizz of course.quizzes){
         delete quizz.quizzes
         quizzes.push(quizz)
      }

      rs.send({data:quizzes})
  }
  else{
      rs.send({data:"NO_COURSE_FOUND"})
  }
}

// Questions management

// POST
async function AddQuestion(rq,rs){
  let course = await rq.quizzes.findOne({course_id:rq.body.course_id})

  if(course !== null){
    let isAdded = (await rq.quizzes.updateOne({course_id:rq.body.course_id},{
      $push:{
        "quizzes.$[quizz].quizz":{
          qid:cuid(),
          question:rq.body.question,
          options:rq.body.options,  // must be array
          answer:rq.body.ans  
        }
      }
    },{
      arrayFilters:[
        {
          "quizz.quizz_id":rq.body.quizz_id
        }
      ]
    })).modifiedCount === 1

    rs.send({data:isAdded})
  }
  else{
    rs.send({data: "NO_COURSE_FOUND"})
  }
}

// PUT
async function UpdateQuestion(rq,rs){
  let course = await rq.quizzes.findOne({course_id:rq.body.course_id})

  if(course !== null){
    let isUpdated = (await rq.quizzes.updateOne({course_id:rq.body.course_id},{
      $set:{
        "quizzes.$[quizz].quizz.$[question].question":rq.body.question,
        "quizzes.$[quizz].quizz.$[question].answer":rq.body.ans,
        "quizzes.$[quizz].quizz.$[question].options":rq.body.options
        }
      }
    ,{
      arrayFilters:[
        {
          "quizz.quizz_id":rq.body.quizz_id
        },{
          "question.qid":rq.body.qid
        }
      ]
    })).modifiedCount === 1

    rs.send({data:isUpdated})
  }
  else{
    rs.send({data: "NO_COURSE_FOUND"})
  }
}

// DELETE
async function DeleteQuestion(rq,rs){

  let course = await rq.quizzes.findOne({course_id:rq.body.course_id})

   if(course !== null){
    let isUpdated = (await rq.quizzes.updateOne({course_id:rq.body.course_id},{
      $pull:{
        "quizzes.$[quizz].quizz":{qid:rq.body.qid}
      }
    },{
      arrayFilters:[
        {
          "quizz.quizz_id":rq.body.quizz_id
        }
      ]
    })).modifiedCount === 1

    rs.send({data:isUpdated})
  }
  else{
    rs.send({data: "NO_COURSE_FOUND"})
  }
}

async function Questions(rq,rs){
  let course = await rq.quizzes.findOne({course_id:rq.query.course_id})
  
  if(course !== null){
    let quizz = course.quizzes.filter((v)=>v.quizz_id === rq.query.quizz_id)

    if(quizz.length !== 0){
      rs.send({data:quizz[0].quizz})
    }
    else{
      rs.send({data:"NO_QUESTIONS_FOUND"})
    }
  }
  else{
    rs.send({data:"NO_COURSE_FOUND"})
  }
}
module.exports = {
    Signin,SignOut,ChangeKey,GetKey,AddStudent,UpdateStudentAccount,DeleteStudentAccount,getStudents,Courses,UploadCourse,
    UpdateCourseLogo,UpdateCourse,DeleteCourse,AddQuizz,UpdateQuizz,DeleteQuizz,Quizzes,AddQuestion,UpdateQuestion,DeleteQuestion,
    Questions
}
