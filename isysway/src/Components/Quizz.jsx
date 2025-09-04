import Quizztable from "./Quizztable.jsx"
import Questions from "./Questions.jsx"

import "../CSS/Quizz.css"
import { useEffect, useState, useCallback } from "react"
import { GetCourses, SignOut } from "../res/IsyswayStudentAPIV1.js"

function Quizz(){
    
    const [history,sethistory] = useState(["Home"])
    const [currentComp,setCompo] = useState("Home")
    const [historyAction,sethis] = useState()
    
    const [title,settitle] = useState("")

    const his_action = useCallback((compo)=>{
        
        if(!history.includes(compo)){
            sethistory([...history,compo])
        }
        else{
            let lochist = [...history]
            while(lochist.indexOf(compo) != (lochist.length - 1)){
              lochist.pop()
            }
            sethistory(lochist)
            setCompo(lochist[lochist.length - 1])
        }
    },[history])

    useEffect(()=>{
      sethis(()=>his_action)
    },[his_action])

    const [courses,setcourses] = useState([])

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(()=>{
      (async()=>{
      try{
        let courses = await GetCourses()
        if (courses.data === "SERVER_ERROR") throw new Error("error")
        setcourses(courses.data)
      }
      catch{
        alert("Server error !")
      }})()

    },[])

    return (
        <div id="courses">
            <div className="title">
                <b><span style={{
                    color:"rgb(0, 8, 255)",
                    fontWeight:"700",
                    marginRight:"3px"
                    }}>i</span>SYSWAY Mock Test {title !== "" && "- " + title}</b>
            </div>
            
            <section id="history">{history.map((v)=><l key={v}><b onClick={()=>{
               historyAction(v)
            }} >{v}</b><span>/</span></l>)}</section>

            <div className="coursels">
              {currentComp === "Home" && (courses.map((v)=>
               <section key={v.course_id} onClick={()=>{
                sessionStorage.setItem("courseid",v.course_id)
                setCompo("Quizztable")
                historyAction("Quizztable")
                settitle(v.course)
                }}>
                <img src={v.logo}></img>
                <b>{v.course}</b>
              </section>))}  
            </div>

            {currentComp === "Quizztable" &&<Quizztable quizzscreen={{history:historyAction,screen:setCompo}} settitle={settitle}/>}
            {currentComp === "Questions" && <Questions settitle={settitle}/>}

            <button id="logout" onClick={async()=>{
               let token = localStorage.getItem("Itoken")
               if(token !== null){
                  let response = await SignOut(token)
                  if(response.data === "SERVER_ERROR"){
                    alert("Server error")
                  }
                  else if(response.data === true){
                    localStorage.clear()
                    location.reload()
                  }
               }
               else{
                alert("You are not logged in")
               }
            }}><i class="fa-solid fa-right-from-bracket"></i></button>
        </div>
    )
}

export default Quizz