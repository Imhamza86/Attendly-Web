import {render,screen} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {describe,expect,it} from "vitest";
import App from "./App";
describe("Attendly application shell",()=>{it("labels synthetic demo content",()=>{render(<MemoryRouter><App/></MemoryRouter>);expect(screen.getByRole("heading",{name:/good morning, alex/i})).toBeInTheDocument();expect(screen.getByText(/demo environment/i)).toBeInTheDocument();});it("provides primary navigation",()=>{render(<MemoryRouter><App/></MemoryRouter>);expect(screen.getByRole("navigation",{name:/main navigation/i})).toBeInTheDocument();expect(screen.getByRole("link",{name:/students/i})).toBeInTheDocument();});});