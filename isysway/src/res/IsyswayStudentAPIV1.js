const SERVER_ORIGIN = "http://localhost:7000"

export async function SignUp(username,email,password,dept,clas,section) {
    let data = await(await fetch(SERVER_ORIGIN + "/quizz/account/signup",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body: JSON.stringify({
           usrnm:username,
           email:email,
           password:password,
           dept:dept,
           class:clas,
           section:section
         })
    })).json()

    return data
}

export async function SignIn(email,password) {
    let data = await(await fetch(SERVER_ORIGIN + "/quizz/account/signin",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body: JSON.stringify({
           email:email,
           password:password
         })
    })).json()

    return data
}

export async function SignOut(token) {
    let data = await(await fetch(SERVER_ORIGIN + "/quizz/account/signout",{
        method:"POST",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        }
    })).json()

    return data
}

export async function ForgetPassword(email) {
    let data = await(await fetch(SERVER_ORIGIN + "/quizz/account/forgetpassword",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify({
            email:email
        })
    })).json()

    return data
}

export async function ChangePassword(email,otp,password) {
    let data = await(await fetch(SERVER_ORIGIN + "/quizz/account/changepassword",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify({
            email:email,
            otp:otp,
            password:password
        })
    })).json()

    return data
}

export async function GetCourses() {
    let data = await(await fetch(SERVER_ORIGIN + "/quizz/courses")).json()

    return data
}

export async function GetStudentQuizzStatus(token,courseid) {
    let data = await(await fetch(SERVER_ORIGIN + `/quizz/studentquizzinfo?course_id=${courseid}`,{
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token,
            person_type:"STUDENT"
        }
    })).json()

    return data
}

export async function GetQuizzQuestions(quizzid,courseid) {
    let data = await(await fetch(SERVER_ORIGIN + `/quizz/questions?quizz_id=${quizzid}&course_id=${courseid}`)).json()

    return data
}

export async function SubmitQuizz(token,answers) {
    let data = await(await fetch(SERVER_ORIGIN + "/quizz/submitanswer",{
        method:"POST",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token,
            person_type:"STUDENT"
        },
        body:JSON.stringify(answers)
    })).json()

    return data
}