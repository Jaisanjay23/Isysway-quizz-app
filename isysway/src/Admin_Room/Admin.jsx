import "./CSS/admin.css"

import Courses from "./Components/Courses.jsx"

import { GetAdminKey,ChangeKey, Signout } from "../res/IsyswayAdminAPIV1"

import { useEffect, useState } from "react"

function Admin(){

    const [key,setkey] = useState("")
    const [screen,setscreen] = useState("null")
        
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(()=>{
        (async()=>{
       let key = await GetAdminKey(sessionStorage.getItem("ADMIN_TOKEN"))
       setkey(key.data)})()
    },[])

    const changekey = async ()=>{
        try{
            let oldkey = prompt("Enter old admin key :")
            let key = prompt("Enter new admin key :")
            
            if((key !== null) && (oldkey !== null)){
              if((key.length !== 0 || key !== " ") && (oldkey.length !== 0 || oldkey !== "")){
                 let response = await ChangeKey(oldkey,key,sessionStorage.getItem("ADMIN_TOKEN"))
                 if(typeof response.data === "string"){
                   setkey(response.data)
                   alert("Successfully changed !")
                 }
                 else if(response.data === false){
                   alert("Key updation failed !")
                 }
                 else if(response.data === "TOKEN_EXPIRED"){
                   alert("Your token was expired. Please sign in again !")
                 }
                 else if(response.data === "SERVER_ERROR"){
                   alert("Server error !")
                 }
                 else{
                 throw new Error("ERROR")
                }
              }
              else{
                alert("Please fill all field. try again !")
              }
            }
        }
        catch{
            alert("Somehtig went wrong !")
        }
    }

    const signout = async function(){
        try{
            let response = await Signout(sessionStorage.getItem("ADMIN_TOKEN"))
            if(response.data === true){
                sessionStorage.clear()
                location.reload()
            }
            else if(response.data === false){
                alert("Can't logged out !")
            }
            else if(response.data === "TOKEN_EXPIRED"){
                alert("Your token was expired. Please sign in again !")
            }
            else if(response.data === "SERVER_ERROR"){
                alert("Server error !")
            }
            else{
                throw new Error()
            }
        }
        catch{
            alert("Something went wrong !")
        }
    }
    return (
    <div id="admin">
     
        <div className="title">
          <b><span style={{
                    color:"rgb(0, 13, 255)",
                    fontWeight:"700",
                    marginRight:"3px"
                    }}>i</span>SYSWAY Admin Room</b>
       </div>
        
        {screen === "null" && <><div className="actions">
            <div className="course" onClick={()=>{
                setscreen("courses")
            }}>
                <section>
                <i class="fa-solid fa-graduation-cap"></i>
                <b>Courses Management</b>
                </section>
                <p>Manage courses, add quizz, update quizz, delete quizz, add questions, update question etc.</p>
            </div>

            <div className="course" onClick={()=>{
                setscreen("students")
            }}>
                <section>
                <i class="fa-solid fa-users"></i>
                <b>Students Management</b>
                </section>
                <p>Manage students, add student, update student data, delete delete student and view students.</p>
            </div>

        </div>
        
        <div className="adkeyhold">
           <div id="adminkey">
                <section>
                  <i class="fa-solid fa-key"></i>
                  <b>Admin Entry key</b>
                </section>
                <p>Your Admin key : {key}</p>
                <b onClick={changekey}>CHANGE KEY</b>
                <b onClick={signout}>SIGN OUT</b>
           </div>
        </div></>}

        {screen === "courses" && <Courses/>}
    </div>)
}

export default Admin