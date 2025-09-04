// Student API Functions version 1

const jwt = require("jsonwebtoken")
const SendOTP = require("../Server_components/OTPmanagerv1.js")
const shuffleArray = require("lodash").shuffle

// POST
async function SignUp(rq,rs){
   try{
       let email = (await rq.accounts.findOne({email:rq.body.email})) === null
       let pass = (await rq.accounts.findOne({password:rq.body.password})) === null

       if(email && pass){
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
       else{
         rs.send({data:"EXIST"})
       }
      }
    catch(e){
       console.log(e.message)
       throw new Error("ERROR")
    }
}

// POST
async function ForgetPassword(rq,rs){
    try{
      let account = await rq.accounts.findOne({email:rq.body.email})

      if(account !== null){
        let OTP = await SendOTP(process.env.ADMIN_EMAIL,account.email,"Isysway - OTP for Forget password")
        
        await rq.accounts.updateOne({email:rq.body.email},{
                $set:{
                   OTP:OTP
                }
        })
        setTimeout(async()=>{
          await rq.accounts.updateOne({email:rq.body.email},{
                $set:{
                   OTP:null
                }})
              },300000 ) // (1000 * 60) -> (60000 * 5) -> (300000) //-> 1000ms = 1s, 60000ms = 1m ,300000ms = 5m
        rs.send({data:rq.body.email})
      }
      else{
        rs.send({data:"UNKNOWN_ACCOUNT"})
      }
    }
    catch(e){
      throw new Error("ERROR")
    }
}

// POST
async function ChangePassword(rq,rs){
  try{
    const OTP = rq.body.otp
    let assignedOTP = await rq.accounts.findOne({email:rq.body.email})

    if(assignedOTP !== null){
        if(assignedOTP.OTP === OTP){
            await rq.accounts.updateOne({email:rq.body.email},{
                $set:{
                   OTP:null,
                   password:rq.body.password
                }
            })
            rs.send({data:true})
        }
        else if(assignedOTP.OTP === null){
          rs.send({data:"TIME_OUT"})
        }
        else{
            rs.send({data:"INCORRECT_OTP"})
        }
    }
    else{
      rs.send({data:"UNKNOWN_ACCOUNT"})
    }
  }
  catch(e){
    throw new Error("ERROR")
  }
}

// POST
async function SignIn(rq,rs){
    try{
      let account = await rq.accounts.findOne({email:rq.body.email})

      if(account !== null){
         if(account.password === rq.body.password){
            const token = jwt.sign({
              stud_email:account.email,
              person_type:"STUDENT"
            },process.env.JWT_SECRET,{expiresIn:"10h"})
            rs.send({data:token})
         }
         else{
            rs.send({data:"INCORRECT_PASSWORD"})
         }
      }
      else{
        rs.send({data:"UNKNOWN_ACCOUNT"})
      }
    }
    catch(e){
      throw new Error("ERROR")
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

// GET
async function Courses(rq,rs){
   try{
     let Quizzes = await rq.quizzes.find({},{projection:{_id:0,logo:1,course:1,course_id:1,quizzes:1}}).toArray()
     rs.send({data:Quizzes})
   }
   catch(e){
     throw new Error("ERROR")
   }
}

// GET
async function QuizzStatus(rq,rs){
   try{
      const studQuizzInfo = await rq.studentquizzinfo.findOne({
              student_email:rq.student_email
            })
      let quizzInfo = await rq.quizzes.find({course_id:rq.query.course_id},{projection:{quizzes:1,_id:0}}).toArray()
      if(quizzInfo.length !== 0){
          let quizzstatus = []
          
          if(studQuizzInfo !== null){
              for(let quizz of quizzInfo[0].quizzes){
              const marksPerQuizz = quizz.mark * quizz.quizz.length
            
              let coursefiltered = studQuizzInfo.quizzes_status.filter((v,i)=> v.courseID === rq.query.course_id)[0]
              let quizzfiltered = coursefiltered.quizzes.filter((v,i)=> v.quizzID === quizz.quizz_id)[0]

              quizzstatus.push({
                course_id:rq.query.course_id,
                quizz_id:quizz.quizz_id,
                title:quizz.title,
                score:quizzfiltered.score,
                completed:quizzfiltered.completed,
                marksPerQuizz:marksPerQuizz
              }) 
               }
          }
          else{
              throw new Error("ERROR")
          } 
          rs.send({data:quizzstatus})  
        }  
      else{
        rs.send({data:"NO_COURSE_FOUND"})
      }
   }
   catch(e){
      console.log(e.message)   
      throw new Error("ERROR")
   }
}

// GET
async function Questions(rq,rs){
  try{
    let course = await rq.quizzes.findOne({course_id:rq.query.course_id},{projection:{
        quizzes:1,_id:0
    }})
   
    if(course !== null){
       let quizze = course.quizzes.filter((v,i)=>v.quizz_id === rq.query.quizz_id)[0]
       for(let question of quizze.quizz){
          delete question.answer
       }
       rs.send({data:{
         title:quizze.title + " " + quizze.mark + " mark for per question",
         questions:shuffleArray(quizze.quizz)}})
    }
    else{
      rs.send({data:"NO_COURSE_FOUND"})
    }
  }
  catch(e){
    throw new Error("ERROR")
  }
}

// POST
async function SubmitAnswer(rq,rs){
    
  const Course_ID = rq.body.course_id
  const Quizz_ID = rq.body.quizz_id
  const answers = rq.body.answers    // object
  
  try{
    let course = await rq.quizzes.findOne({course_id:Course_ID},{projection:{
        quizzes:1,_id:0
    }})

    if(course !== null){
       let quizz = course.quizzes.filter((v,i)=> v.quizz_id === Quizz_ID)[0]

       const MARK_PER_QUESTION = quizz.mark
       const TOTAL_MARKS = quizz.quizz.length * MARK_PER_QUESTION
       let SCORE = 0

       // Correction stage
       for(let answer of answers){
         const correctanswer = quizz.quizz.filter((v,i)=> v.qid === answer.qid)[0].answer
         if(answer.answer === correctanswer){
           SCORE += MARK_PER_QUESTION
         }
       }
       
      await rq.studentquizzinfo.updateOne({student_email:rq.student_email},{
          $set:{
            "quizzes_status.$[course].quizzes.$[quizze].score":SCORE,
            "quizzes_status.$[course].quizzes.$[quizze].completed":true
          }},{
          arrayFilters:[
             {"course.courseID":Course_ID},
             {"quizze.quizzID":Quizz_ID}]
       })
      if(SCORE === TOTAL_MARKS){
        rs.send({data:{result:"SENTUM",score:SCORE}})
      }
      else if(SCORE === 0){
        rs.send({data:{result:"FAIL",score:SCORE}})
      }
      else {
        rs.send({data:{result:"GOOD",score:SCORE}})
      }
    }
    else{
       rs.send({data:"NO_COURSE_FOUND"})
    }
  }
  catch(e){
    throw new Error("ERROR")
  }
} 
module.exports = {
    SignUp,SignIn,SignOut,ForgetPassword,Courses,QuizzStatus,Questions,SubmitAnswer,ForgetPassword,ChangePassword
}