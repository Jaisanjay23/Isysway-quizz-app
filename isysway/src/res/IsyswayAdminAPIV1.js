const SERVER_ORIGIN = "http://localhost:7000"

export async function Signin(key) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/signin",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify({
            key:key
        })
    })).json())

    return data
}

export async function Signout(token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/signout",{
        method:"POST",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        }
    })).json())

    return data
}

export async function ChangeKey(oldkey,key,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/changekey",{
        method:"PUT",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
            oldkey:oldkey,
            newkey:key
        })
    })).json())

    return data
}

export async function GetAdminKey(token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/key",{
        headers:{
            authorization:"Bearer " + token
        }
    })).json())

    return data
}
export async function Addstudent(username,email,pass,dept,clas,sec,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/addstudent",{
        method:"POST",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
           usrnm:username,
           email:email,
           password:pass,
           dept:dept,
           class:clas,
           section:sec
        })
    })).json())

    return data
}

export async function Updatestudent(username,oldemail,email,pass,dept,clas,sec,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/updatestudentaccount",{
        method:"PUT",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
            oldemail:oldemail,
           usrnm:username,
           email:email,
           password:pass,
           dept:dept,
           class:clas,
           section:sec
        })
    })).json())

    return data
} 

export async function Deletestudent(email,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/deletestudentaccount",{
        method:"DELETE",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
           email:email
        })
    })).json())

    return data
}

export async function Getstudents(token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/students",{
        headers:{
            authorization:"Bearer " + token
        }
    })).json())

    return data
}

export async function GetCourses(token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/courses",{
        headers:{
            authorization:"Bearer " + token
        }
    })).json())

    return data
}

export async function UploadCourse(courseFormdata,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/course/uploadcourse",{
        method:"POST",
        headers:{
            authorization:"Bearer " + token
        },
        body:courseFormdata
    })).json())

    return data
}

export async function UpdateCourseLogo(image,courseid,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/course/updatecourselogo?" + "course_id=" + courseid,{
        method:"PUT",
        headers:{
            authorization:"Bearer " + token
        },
        body:image
    })).json())

    return data
}

export async function UpdateCourse(coursename,courseid,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/course/updatecourse",{
        method:"PUT",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
            course_name:coursename,
            course_id:courseid
        })
    })).json())

    return data
}

export async function DeleteCourse(courseid,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/course/deletecourse",{
        method:"DELETE",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
            course_id:courseid
        })
    })).json())

    return data
}

export async function UploadQuizz(courseid,title,mark,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/course/quizz/addquizz",{
        method:"POST",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
            course_id:courseid,
            title:title,
            mark:mark
        })
    })).json())

    return data
}

export async function UpdateQuizz(courseid,quizzid,title,mark,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/course/quizz/updatequizz",{
        method:"PUT",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
            course_id:courseid,
            quizz_id:quizzid,
            title:title,
            mark:mark
        })
    })).json())

    return data
}

export async function DeleteQuizz(courseid,quizzid,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/course/quizz/deletequizz",{
        method:"DELETE",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
            course_id:courseid,
            quizz_id:quizzid
        })
    })).json())

    return data
}

export async function GetQuizzes(courseid,quizzid,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/course/quizz/quizzes?" + "course_id=" + courseid,{
        headers:{
            authorization:"Bearer " + token
        }
    })).json())

    return data
}

export async function UploadQuestion(courseid,quizzid,question,options,answer,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/course/quizz/question/addquestion",{
        method:"POST",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
            course_id:courseid,
            question:question,
            quizz_id:quizzid,
            options:options,
            ans:answer
        })
    })).json())

    return data
}

export async function UpdateQuestion(courseid,quizzid,qid,question,options,answer,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/course/quizz/question/updatequestion",{
        method:"PUT",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
            course_id:courseid,
            question:question,
            quizz_id:quizzid,
            qid:qid,
            options:options,
            ans:answer
        })
    })).json())

    return data
}

export async function DeleteQuestion(courseid,quizzid,qid,question,options,answer,token) {
    let data = (await(await fetch(SERVER_ORIGIN + "/admin/course/quizz/question/deletequestion",{
        method:"DELETE",
        headers:{
            "Content-Type":"application/json",
            authorization:"Bearer " + token
        },
        body:JSON.stringify({
            course_id:courseid,
            quizz_id:quizzid,
            qid:qid,
        })
    })).json())

    return data
}

export async function GetQuestions(courseid,quizzid,token) {
    let data = (await(await fetch(SERVER_ORIGIN + `/admin/course/quizz/question/questions?course_id=${courseid}&quizz_id=${quizzid}`,{
        headers:{
            authorization:"Bearer " + token
        }
    })).json())

    return data
}