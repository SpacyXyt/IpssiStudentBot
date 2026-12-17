import { BsSearch } from "react-icons/bs";

export default function App() {

  return (
    <div>
      <nav className="navbar">
        <div className="searchbar">
          <BsSearch size={32} />
          <input type="text" name="settings" id="settings" />
        </div>
      </nav>
    </div>
  );
}