import {describe,expect,it} from "vitest";
import {previewStudentCsv} from "./studentCsvImport";

const classes=[{id:"class-a",name:"Computer Science",division:"A",academic_year:"2026-2027",status:"active"}];

describe("student CSV preview",()=>{
  it("parses quoted commas and escaped quotation marks",()=>{
    const result=previewStudentCsv('student_number,full_name\nCS001,"Smith, Jane"\nCS002,"O""Brien, Sam"',[],[]);
    expect(result.error).toBeNull();
    expect(result.rows.map(row=>row.fullName)).toEqual(["Smith, Jane",'O"Brien, Sam']);
  });

  it("resolves a class using name, division and academic year",()=>{
    const result=previewStudentCsv("student_number,full_name,class_name,division,academic_year\nCS001,Student One,Computer Science,A,2026-2027",classes,[]);
    expect(result.rows[0].classId).toBe("class-a");
    expect(result.rows[0].errors).toEqual([]);
  });

  it("rejects existing and repeated student numbers",()=>{
    const result=previewStudentCsv("student_number,full_name\nCS001,Student One\nCS001,Student Two\nCS002,Student Three",[],["CS001"]);
    expect(result.rows[0].errors).toContain("Student number already exists in this institution.");
    expect(result.rows[1].errors).toContain("Student number already exists in this institution.");
    expect(result.rows[2].errors).toEqual([]);
  });

  it("rejects missing names and unmatched classes",()=>{
    const result=previewStudentCsv("student_number,full_name,class_name,division,academic_year\nCS001,,Unknown,A,2026-2027",classes,[]);
    expect(result.rows[0].errors).toContain("Full name is required.");
    expect(result.rows[0].errors).toContain("Class was not found for this academic year and division.");
  });

  it("rejects malformed quotes and missing required headers",()=>{
    expect(previewStudentCsv('student_number,full_name\nCS001,"Unclosed',[],[]).error).toMatch(/unclosed quotation/i);
    expect(previewStudentCsv("student_number,class_name\nCS001,Computer Science",[],[]).error).toMatch(/full_name/i);
  });

  it("handles a UTF-8 BOM and CRLF line endings",()=>{
    const result=previewStudentCsv("\uFEFFstudent_number,full_name\r\nCS001,Student One\r\n",[],[]);
    expect(result.error).toBeNull();
    expect(result.rows).toHaveLength(1);
  });

  it("enforces the 500-row limit",()=>{
    const rows=Array.from({length:501},(_,i)=>"CS"+i+",Student "+i).join("\n");
    const result=previewStudentCsv("student_number,full_name\n"+rows,[],[]);
    expect(result.error).toMatch(/500-row limit/i);
  });
});
