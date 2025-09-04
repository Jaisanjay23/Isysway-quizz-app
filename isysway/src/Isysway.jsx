import { useEffect, useState } from "react"
import Entry  from "./Auth/Entry.jsx"
import Quizz from "./Components/Quizz.jsx"

import Admin from "./Admin_Room/Admin.jsx"

function Isysway(){

    const [screen,setscreen] = useState("entry")


    useEffect(()=>{
        if(localStorage.getItem("Itoken") !== null){
            setscreen("quizz")
        }
        else if(sessionStorage.getItem("ADMIN_TOKEN") !== null){
            setscreen("admin")
        }
    },[])
    return (
    <div id="isysway">
        {screen === "entry" && <Entry appscreenFN={setscreen}/>}
        {screen === "quizz" && <Quizz/>}
        {screen === "admin" && <Admin/>}
    </div>)
}

export default Isysway