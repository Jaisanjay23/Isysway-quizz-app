import {  useCallback, useEffect, useRef, useState} from "react"
import "../CSS/login.css"

import {SignIn,ForgetPassword,ChangePassword} from "../res/IsyswayStudentAPIV1.js"
import {Signin as adminSignin} from "../res/IsyswayAdminAPIV1.js"

function Login({screenFunction,type,appscreen,personChoosed}){
    
    const email = useRef()
    const password = useRef()

    const entered_email = useRef("")

    const [forgetpass,setforgetpass] = useState(false)
    const [buttonTxt,setbuttontext] = useState("LOG IN") 
    const [inp1Placeholder,setinp1text] = useState("Email")
    const [inp2Placeholder,setinp2text] = useState("Password")
    const [isOtpSent,setotpsent] = useState(false)
    const sigfn = useCallback(signin,[type])
    const [fn,setfn] = useState(()=>sigfn)
    

    useEffect(()=>{
        setfn(()=>sigfn)
    },[sigfn])

    useEffect(()=>{
       if(type === "student"){
          setinp1text("Email")
          email.current.value = ""
       } 
       else{
          setinp1text("Admin Entry Key")
          email.current.value = ""
       }
    },[type])

    async function signin(){
         if(type === "student"){
           
            let isFieldsNotEmpty = (email.current.value.length !== 0 && password.current.value.length !== 0) && 
                                 (email.current.value !== " " && password.current.value !== " ")
            try{
                if(isFieldsNotEmpty){
                    setbuttontext("Please wait...")
                    let response = await SignIn(email.current.value,password.current.value)
                    setbuttontext("LOG IN")
                    if(response.data === 'INCORRECT_PASSWORD'){
                       alert("Password is incorrect!")
                    }
                    else if(response.data === 'UNKNOWN_ACCOUNT'){
                       alert("No Account Found !")
                    }
                    else if(response.data === 'SERVER_ERROR'){
                       alert("Server error !")
                    }
                    else{
                       localStorage.setItem("Itoken",response.data)
                       appscreen("quizz")
                    }
                }
                else{
                    alert("Please fill all fields !")
                }
            }
            catch{
                alert("Something went wrong !")
            }
         }
         else if(type === "admin"){
            try{
                if(email.current.value !== "" || email.current.value.length !== 0){
                   let token = await adminSignin(email.current.value)
              
                   if(token.data === "INVALID_KEY"){
                      alert("Key is incorrect !")
                   }
                   else if(token.data === "SERVER_ERROR"){
                      alert("Server error !")
                   }
                   else{
                      sessionStorage.setItem("ADMIN_TOKEN",token.data)
                      appscreen("admin")
                   }
                }
                else{
                    alert("Please enter admin entry key !")
                }
            }
            catch{
              alert("Something went wrong !")
            }

         }
        }

    async function forgetpassword(){
        let isFieldsNotEmpty = (email.current.value.length !== 0) && (email.current.value !== " ")
        
        try{
          if(isFieldsNotEmpty) {
            setbuttontext("Please wait...")
            let response = await ForgetPassword(email.current.value)
            setbuttontext("SEND OTP")
            if(response.data === "UNKNOWN_ACCOUNT"){
                alert("No Account Found !")
            }
            else if(response.data === "SERVER_ERROR"){
                alert("Server error !")
            }
            else{
                alert("Your OTP sent to " + response.data)
                entered_email.current = email.current.value
                email.current.value = ""
                setbuttontext("CHANGE PASSWORD")
                setinp1text("OTP")
                setinp2text("Password")
                setotpsent(true)
                setfn(()=>changepassword)
            }
          } 
          else{
            alert("Please fill all fields !")
          }  
        }
        catch{
            alert("Something went wrong !")
        }
    }
    
    async function changepassword(){
        let isFieldsNotEmpty = (email.current.value.length !== 0 && password.current.value.length !== 0) && 
                                 (email.current.value !== " " && password.current.value !== " ")
            
        try{
            if(isFieldsNotEmpty){
                setbuttontext("Please wait...")
                let response = await ChangePassword(entered_email.current,email.current.value,password.current.value)
                setbuttontext("CHANGE PASSWORD")
                if(response.data === "TIME_OUT"){
                    alert("Time Out. Please try again !")
                }
                else if(response.data === "INCORRECT_OTP"){
                    alert("OTP is incorrect !")
                }
                else if(response.data === "UNKNOWN_ACCOUNT"){
                    alert("No Account Found !")
                }
                else if(response.data === "SERVER_ERROR"){
                    alert("Server error !")
                }
                else{
                    alert("Your password Successfully changed !")
                    setTimeout(()=>{
                         localStorage.clear()
                         location.reload()
                    },2000)
                }
            }
            else{
                alert("Please fill all fields !")
            }
        }  
        catch{
            alert("Something went wrong !")
        }                       
    }
    return ( 
    <div id="login">
       <b>Login</b>
       <input type="text" placeholder={inp1Placeholder} ref={email}></input>

       {(((!forgetpass) || isOtpSent) && (type !== "admin")) && 
       <input type="password" placeholder={inp2Placeholder} ref={password}></input>}

       {(!forgetpass && type !== "admin") && <b id="reset" onClick={()=>{
         personChoosed(true)
        setforgetpass(true)
        setbuttontext("SEND OTP")
        setfn(()=>forgetpassword)
        }}>Forget password?</b>}

       <button onClick={()=>{fn()}}>{buttonTxt}</button>
       {!forgetpass && <p>Create one, <b onClick={()=>{screenFunction("signup")}}>Sign Up</b></p>}
    </div>
    )
}

export default Login