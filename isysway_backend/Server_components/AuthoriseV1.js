const jwt = require("jsonwebtoken")

async function Authorise(rq,rs,next){
  
  let IsWeNeedToAuthorise = true
  const requests = [".png","account/signin","account/signup",
     "account/signout","forgetpassword","changepassword","courses","questions","admin/signin"]
  
  for(let request of requests){
    if(rq.url.includes(request)){
       IsWeNeedToAuthorise = false
       break
    }
  }

  try{
     if(IsWeNeedToAuthorise){
         const token = rq.headers.authorization.split(" ")[1] // Authorization : Bearer <token>
         const payload = jwt.verify(token,process.env.JWT_SECRET)       // In Payload, person_type : STUDENT || ADMIN 
         const IsLoggedOut = await (async()=>{
             return (await rq.signoutedjwts.find().toArray())[0].JWTs.includes(token)
         })()
        
         if(payload.person_type === "STUDENT"){
           if(IsLoggedOut) throw new Error("LOGGED_OUT")
            
           if(rq.url.includes("admin")) throw new Error("FRADULANT_ERROR") 
           rq.student_email = payload.stud_email
           next()
         }
         else if(payload.person_type === "ADMIN"){
           if(IsLoggedOut) throw new Error("LOGGED_OUT")
           next()
         }
         else{
           rs.send({data:"UNKNOWN_PERSON"})
         }
      }
      else{
         next()
      }
  }
  catch(e){
     if(e.message === "jwt expired"){
       rs.send({data:"TOKEN_EXPIRED"})
     }
     else if(e.message === "invalid token" || e.message === "invalid signature"){
       rs.send({data:"INVALID_TOKEN"}) 
     }
     else if(e.message === "LOGGED_OUT"){
       rs.send({data:e.message})
     }
     else if(e.message === "FRADULANT_ERROR"){
       rs.send({data:"FRAUD_ERROR"})
     }
     else{
      throw new Error("ERROR")
     }
  }
}

module.exports = Authorise

