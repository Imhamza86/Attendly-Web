import {fireEvent,render,screen} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {afterEach,describe,expect,it} from "vitest";
import App from "./App";

afterEach(()=>{
  document.documentElement.removeAttribute("data-theme");
  window.localStorage.clear();
});

describe("Attendly application shell",()=>{
  it("labels synthetic demo content",()=>{
    render(<MemoryRouter><App/></MemoryRouter>);
    expect(screen.getByRole("heading",{name:/good morning, alex/i})).toBeInTheDocument();
    expect(screen.getByText(/demo environment/i)).toBeInTheDocument();
  });

  it("provides primary navigation",()=>{
    render(<MemoryRouter><App/></MemoryRouter>);
    expect(screen.getByRole("navigation",{name:/main navigation/i})).toBeInTheDocument();
    expect(screen.getByRole("link",{name:/students/i})).toBeInTheDocument();
  });

  it("switches and persists the colour theme",()=>{
    render(<MemoryRouter><App/></MemoryRouter>);
    fireEvent.click(screen.getByRole("button",{name:/switch to dark theme/i}));
    expect(document.documentElement).toHaveAttribute("data-theme","dark");
    expect(window.localStorage.getItem("attendly-theme")).toBe("dark");
    fireEvent.click(screen.getByRole("button",{name:/switch to light theme/i}));
    expect(document.documentElement).toHaveAttribute("data-theme","light");
  });

  it("opens the command search with Ctrl+K and closes it with Escape",()=>{
    render(<MemoryRouter><App/></MemoryRouter>);
    fireEvent.keyDown(window,{key:"k",ctrlKey:true});
    expect(screen.getByRole("dialog",{name:/quick navigation/i})).toBeInTheDocument();
    fireEvent.keyDown(window,{key:"Escape"});
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens the device registry without showing sample readers",()=>{
    render(<MemoryRouter><App/></MemoryRouter>);
    fireEvent.click(screen.getByRole("link",{name:/devices/i}));
    expect(screen.getByRole("heading",{name:"Devices"})).toBeInTheDocument();
    expect(screen.getByText(/no sample devices are shown here/i)).toBeInTheDocument();
  });

  it("opens the reports workspace with an honest backend connection state",()=>{\n    render(<MemoryRouter><App/></MemoryRouter>);\n    fireEvent.click(screen.getByRole("link",{name:/reports/i}));\n    expect(screen.getByRole("heading",{name:"Reports"})).toBeInTheDocument();\n    expect(screen.getByText(/no sample report values are shown/i)).toBeInTheDocument();\n  });\n\n  it("opens the database-backed attendance workspace",()=>{
    render(<MemoryRouter><App/></MemoryRouter>);
    fireEvent.click(screen.getByRole("link",{name:/attendance/i}));
    expect(screen.getByRole("heading",{name:"Attendance"})).toBeInTheDocument();
    expect(screen.getByText(/connect the development supabase project/i)).toBeInTheDocument();
    expect(screen.getByText(/no demo attendance is shown/i)).toBeInTheDocument();
  });

  it("opens the institution-scoped students workspace",()=>{
    render(<MemoryRouter><App/></MemoryRouter>);
    fireEvent.click(screen.getByRole("link",{name:/students/i}));
    expect(screen.getByRole("heading",{name:"Students"})).toBeInTheDocument();
    expect(screen.getByText(/connect the development supabase environment/i)).toBeInTheDocument();
  });

  it("opens the institution-scoped classes workspace",()=>{
    render(<MemoryRouter><App/></MemoryRouter>);
    fireEvent.click(screen.getByRole("link",{name:/classes & sessions/i}));
    expect(screen.getByRole("heading",{name:/classes & sessions/i})).toBeInTheDocument();
    expect(screen.getByText(/connect the development supabase environment/i)).toBeInTheDocument();
  });
});
