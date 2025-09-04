import {  useEffect, useRef, useState } from "react"
import "../CSS/quizztable.css"

import { GetStudentQuizzStatus } from "../res/IsyswayStudentAPIV1"

function Quizzes({quizzscreen,settitle}){
   
   const [status,setstatus] = useState([])
   const stat = useRef(status)

   const SI = useRef(0)

   // eslint-disable-next-line react-hooks/exhaustive-deps
   useEffect(()=>{
    (async()=>{
      try{
        let status = await GetStudentQuizzStatus(localStorage.getItem("Itoken"),sessionStorage.getItem("courseid"))
        if(status.data === "NO_COURSE_FOUND"){
            alert("No course is there !")
        }
        else if(status.data === "SERVER_ERROR"){
            alert("Server error !")
        }
        else if(status.data === "UNKNOWN_PERSON"){
            throw new Error("ERROR")
        }
        else if(status.data === "TOKEN_EXPIRED"){
            localStorage.clear()
            alert("Please sign in again !. Your token was expired !")
            location.reload()
        }
        else{
            setstatus(status.data)
            console.log(status)
            stat.current = status.data
            console.log(stat.current)
        }
      } 
      catch{
        alert("Something went wrong !")
      } })()
      
      return ()=>{settitle("")}
   },[]) 
   
   const search = function (e) { return stat.current.filter((v)=> v.title === e.currentTarget.value)}
   return (
     <div id="table">
     
        <div>

        <div>
            {/*<section>
                <b>Entries upto </b>
            <select>
                <option>10</option>
                <option>25</option>
                <option>30</option>
                <option>100</option>
            </select>
            </section>*/}

            <input type="text" placeholder="Search quizz" onChange={(e)=>{
                SI.current = 0
                setstatus(search(e))}}></input>
        </div>

        <table>
            
        <thead> 
        <tr>
            <th>S.NO</th>
            <th>Quizz</th>
            <th>Score</th>
            <th>Status</th>
            <th>Action</th>
        </tr>
        </thead>
        
        {status.map((v)=>{
            SI.current++
            return(
            <tbody key={v.quizz_id}>  
            <tr >
            <td>{SI.current}</td>
            <td>{v.title}</td>
            <td>{v.score + "/" + v.marksPerQuizz}</td>
            <td>{v.completed ? "Completed":"Pending"}</td>
            <td><button onClick={()=>{
                sessionStorage.setItem("quizzid",v.quizz_id)
                quizzscreen.history("Questions")
                quizzscreen.screen("Questions")
                }}><i class="fa-solid fa-pencil"></i>Take quizz</button></td>
        </tr></tbody>  )
        })}

        </table>
        </div>
     </div>
   )
}

export default Quizzes