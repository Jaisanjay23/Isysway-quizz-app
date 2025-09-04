import { useEffect, useRef, useState } from "react"
import "../CSS/Questions.css"
import cuid from "cuid"
import { GetQuizzQuestions, SubmitQuizz } from "../res/IsyswayStudentAPIV1"

function Questions({settitle}){
    
    let [questions,setqustions] = useState([])
    let [subbtntxt,settxt] = useState("SUBMIT")

    let questionElement = useRef()

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(()=>{
        (async()=>{
        try{
           let questions_l = await GetQuizzQuestions(sessionStorage.getItem("quizzid"),sessionStorage.getItem("courseid"))
           if(questions_l.data === "NO_COURSE_FOUND"){
            alert("No course is there !")
           }
           else if(questions_l.data === "SERVER_ERROR"){
            alert("Server error")
           }
           else {
            setqustions(questions_l.data.questions) 
            settitle(questions_l.data.title)
           }
        }
        catch{
           alert("Something went wrong !")
        }})()
    },[])

    const submitquizz = useRef(async()=>{
        let questionel = questionElement.current.getElementsByTagName("jo")//.item(0).getElementsByTagName("input")

        const answers = []
        const radioValues = []

        let isAnyNotSelected = false
 
        for(let field of questionel){
            let optionNum = 0
            const radioButton = field.getElementsByTagName("input")

            while(optionNum != 4){
               radioValues.push(radioButton.item(optionNum).checked)
               optionNum++
            }
            
            let trueRadio = radioValues.filter((v)=>v === true)
            if(trueRadio.length !== 0){
                let ans = radioButton.item(radioValues.indexOf(trueRadio[0])).value
                answers.push({
                    qid:field.getAttribute("qid"),
                    answer:ans
                })
                radioValues.splice(0,radioValues.length)
            }
            else{
                isAnyNotSelected = true
                break
            }
        }

        if(!isAnyNotSelected){
            const ans_format = {
                course_id:sessionStorage.getItem("courseid"),
                quizz_id:sessionStorage.getItem("quizzid"),
                answers:answers
            }
            
            let result = await SubmitQuizz(localStorage.getItem("Itoken"),ans_format)
            console.log(result)
            settxt("Please wait...!. Within few minutes after, you will get your result")
            if(result.data === "NO_COURSE_FOUND"){
                alert("No course are there !")
            }
            else if(result.data === "SERVER_ERROR"){
                alert("Server error")
            }
            else if(result.data === "TOKEN_EXPIRED"){
                localStorage.clear()
                alert("Please sign in again !. Your token was expired !")
            }
            else{
                switch(result.data.result){
                    case "GOOD":
                        alert(`Your score is ${result.data.score}. Try to score more !`)
                        location.reload()
                        break
                    case "SENTUM":
                        alert(`Congratulation ! your score is ${result.data.score}. You are first rank !`)
                        location.reload()
                        break
                    case "FAIL":
                        alert(`Your score is ${result.data.score}. You are fail !. Don't feel sad it just marks. But just improve your skills from now`) 
                        location.reload()        
                }
            }
        }
        else{
            alert("Please give answer for all questions !")
        }
    })
    return (
        <div id="questions" ref={questionElement}>

           {questions.map((v)=><jo qid={v.qid}>
             <p>{v.question}</p> 
             <Option options={v.options} />
           </jo>)}

           <button onClick={submitquizz.current}>{subbtntxt}</button>
        </div>
    )
}

function Option({options}){

    let Options = []
    let nid = cuid()
    for(let index in options){
        const ID = cuid()
        console.log(ID)
        Options.push(<>
        <section>
        <input type="radio" id={ID} name={nid} value={options[index]} autoCapitalize="off"></input>
        <label for={ID}>{options[index]}</label>
        </section>
        </>)
    }

    return (
    <div>
      {Options}
    </div>)
}

export default Questions