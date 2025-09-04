// Entry (Authentication & Athorization)

import { useState } from 'react'
import '../CSS/entry.css'
import Login from "./Login.jsx"
import Signup from './Signup.jsx'

function Entry(props) {

  const [screen,setscreen] = useState("login")
  const [persontype,setpersontype] = useState("student")
  const [personseleted,select] = useState(false)
  const [person_button_color,setcolor] = useState({
         b1:{
           txt:"white",
           back:"rgb(46, 0, 199)"
         },
         b2:{
            txt:"black",
            back:"white"   
         }
   })

  return (
    <div id="entry">
       <div className="title">
          <b><span style={{
                    color:"rgb(0, 13, 255)",
                    fontWeight:"700",
                    marginRight:"3px"
                    }}>i</span>SYSWAY Mock Test</b>
       </div>

       <div className="persontype">
          {!personseleted && screen !== "signup" && <> <b onClick={()=>{
            setpersontype("student")
            setcolor(
               {
                b1:{
                  txt:"white",
                  back:"rgb(46, 0, 199)"
               },
                b2:{
                  txt:"black",
                  back:"white"   
               }
               }
            )}} style={{color:person_button_color.b1.txt,backgroundColor:person_button_color.b1.back}}>Student</b>
          <b onClick={()=>{
            setpersontype("admin")
            setcolor(
               {
                b1:{
                  txt:"black",
                  back:"white"   
               },
                b2:{
                  txt:"white",
                  back:"rgb(46, 0, 199)"
               }
               }
            )}} style={{color:person_button_color.b2.txt,backgroundColor:person_button_color.b2.back}}>Admin</b></>}
       </div>

       {screen === "login" && <Login type={persontype} screenFunction={setscreen} appscreen={props.appscreenFN} personChoosed={select}/>}
       {screen === "signup" && <Signup type={persontype} screenFunction={setscreen}/>}
    </div>
  )
}

export default Entry
