import { useEffect,useState } from "react"

import "../CSS/courses.css"

import Quizzes from "./Quizzes"

import { GetCourses, UpdateCourseLogo } from "../../res/IsyswayAdminAPIV1"

function Courses(){
    
    const [courses,setcourses] = useState([])
    const [page,setpage] = useState("courses")

    useEffect(()=>{
       (async()=>{
        try{
            let rcourses = await GetCourses(sessionStorage.getItem("ADMIN_TOKEN"))

            if(courses.data === "TOKEN_EXPIRED"){
                alert("Your token was expired. Please sign in again !")
            }
            else if(courses.data === "SERVER_ERROR"){
                alert("Server error !")
            }
            else{
                setcourses([...courses,...rcourses.data]) 
            }
         }
         catch{
            alert("Something went wrong !")
         }
       })()
    },[])

    const updatelogo = async function(e){
        try{
            const uploaderelement = document.getElementById("logoupload")
            uploaderelement.click()
            uploaderelement.onchange = async(e)=>{
               let formdata = new FormData()
               formdata.append("logo",uploaderelement.files[0])
               
               let response = await UpdateCourseLogo(formdata,e.currentTarget.parentElement.parentElement.getAttribute("courseid"),
               sessionStorage.getItem("ADMIN_TOKEN"))

               if(response.data === "IMAGE_DELETION_FAILED"){
                  alert("Image upload was failed ! Due to Old logo deletion failed.")
               } 
               else if(response.data === "UNKNOWN_IMAGE_FILE_FORMAT"){
                  alert("Please upload only PNG image !")
               }
               else if(response.data === "NO_COURSE_FOUND"){
                  alert("No course is there !")
               }
               else if(response.data === "TOKEN_EXPIRED"){
                   alert("Your token was expired. Please sign in again !")
               }
               else if(response.data === "SERVER_ERROR"){
                   alert("Server error !")
               }
               else if(response.data === true){
                   let rcourses = await GetCourses(sessionStorage.getItem("ADMIN_TOKEN"))

                   if(courses.data === "TOKEN_EXPIRED"){
                     alert("Your token was expired. Please sign in again !")
                   }
                   else if(courses.data === "SERVER_ERROR"){
                     alert("Server error !")
                   }
                   else{
                     setcourses([...courses,...rcourses.data]) 
                   }
               }
               else{
                 throw new Error("ERROR")
               }
               formdata.delete("logo")
            }
        }
        catch{
            alert("Something went wrong !") 
        }
    }
    return (
        <div id="admincourses">
           {page === "courses" && courses.map((v)=>
           <>
           <div id="cours" courseid={v.course_id}>
                <section>
                  <img src={v.logo}></img>
                  <b>{v.course}</b>
                </section>
                <section>
                <b onClick={(e)=>{
                    setpage("quizzes")
                    sessionStorage.setItem("courseid",e.currentTarget.parentElement.parentElement.getAttribute("courseid"))
                    }}>MANAGE</b>
                <b onClick={updatelogo}>UPDATE LOGO</b>
                <b>UPDATE COURSE NAME</b>
                <b>DELETE COURSE</b>
                <input type="file" id="logoupload" style={{display:"none"}}></input>
                </section>
           </div>
           <i class="fa-solid fa-plus"></i>
           </>
           )}
           
           {page === "quizzes" && <Quizzes/>}
        </div>
    )
}

export default Courses