import { useRef, useState } from "react"
import "../CSS/login.css"

import {SignUp} from "../res/IsyswayStudentAPIV1.js"

function validateEmail(email){
     if(email.includes("@gmail.")){
       if(email.charAt(email.length - 1) !== "."){
         return true
       }
     }
     else{
        return false
     }
}

function Signup({screenFunction}){

    const fn = useState(()=>signup)
    
    const usernm = useRef()
    const pass = useRef()
    const email = useRef()
    const dept = useRef()
    const clas = useRef()
    const section = useRef()

    async function signup(){
        try{
            let isNotEmptyFields = true
            for(let data of [usernm.current.value,pass.current.value,
                email.current.value,dept.current.value,clas.current.value,section.current.value]){
                  if(data.length === 0){
                    isNotEmptyFields = false
                    break
                  }
            }

            if(isNotEmptyFields){
                let isEmailValid = validateEmail(email.current.value)
                if(isEmailValid){
                    let response = await SignUp(usernm.current.value,email.current.value,
                    pass.current.value,dept.current.value,clas.current.value,section.current.value)
                    if(response.data === "EXIST"){
                       alert("Please try another email or password")
                    } 
                    else if(response.data === "SERVER_ERROR"){
                       alert("Server error")
                    }
                    else{
                       alert(`Your email and password is ${response.data.email} and ${response.data.password}. Keep it safe to access you account in future`)
                       screenFunction("login")
                    }
                }
                else{
                       alert("Email format is invalid")
                }
            }
            else{
                alert("Please fill all fields !")
            }
        }
        catch(e){
            console.log(e.message)
            alert("Something went wrong !")
        }
    }

    return ( 
    <div id="login">
       <b>Sign Up</b>
       <input type="text" placeholder="Username" ref={usernm}></input>
       <input type="password" placeholder="Password" ref={pass}></input>
       <input type="email" placeholder="Email" ref={email}></input>
       <input type="text" placeholder="Department" ref={dept}></input>
       <input type="text" placeholder="Class" ref={clas}></input>
       <input type="text" placeholder="Section" ref={section}></input>
       <button onClick={fn[0]}>SIGN UP</button>
       <p>Go to your account, <b className="signup" onClick={()=>{screenFunction("login")}}>Log In</b></p>
    </div>
    )
}

export default Signup