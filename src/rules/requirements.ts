import type { Program, Requirement } from "../types";

export interface PassedCourse {
  courseId: string;
  credits: number;
}

export interface Result {
  name: string;
  status: "done" | "missing" | "not checked";
  used: string[]; // courses counted toward this requirement
}

function check(req: Requirement, available: PassedCourse[]): Result {
  const { name } = req;
  const have = new Set(available.map((c) => c.courseId));

  // An empty list means it hasn't been filled in yet.
  if ("courses" in req && req.courses.length === 0) {
    return { name, status: "not checked", used: [] };
  }

  switch (req.type) {
    case "all": {
      const used = req.courses.filter((id) => have.has(id));
      const done = used.length === req.courses.length;
      return { name, status: done ? "done" : "missing", used };
    }
    case "pick":{
         const used = req.courses.filter((id) => have.has(id)).slice(0, req.count);
         const done = used.length === req.count;
         return { name, status: done ? "done" : "missing", used };
    }
    case "credits":{
        const used: string[] = [];
        let total = 0;
        for(const course of available){
            if(total >= req.credits){
                break;
            }else{
                if(req.courses.includes(course.courseId)){
                    used.push(course.courseId);
                    total +=course.credits;
                }
            }
        }
        const done = total >=req.credits;
        return { name, status: done ? "done" : "missing", used };
    }
    case "oneSet":{
        const set = req.sets.find((group) => group.every((id) => have.has(id)));
  return { name, status: set ? "done" : "missing", used: set ?? [] };
    }
   
    default:
      return { name, status: "not checked", used: [] };
  }
}

export function checkProgram(program: Program, passed: PassedCourse[]): Result[] {
  let available = [...new Map(passed.map((c) => [c.courseId, c])).values()];
  return program.requirements.map((req) => {
    const result = check(req, available);
    // No double-counting: a used course can't count again.
    available = available.filter((c) => !result.used.includes(c.courseId));
    return result;
  });
}