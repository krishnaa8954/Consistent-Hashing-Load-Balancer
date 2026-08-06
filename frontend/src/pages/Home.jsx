import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-950 px-4 text-neutral-200">
      <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-lg p-8 shadow-xl text-center">
        <h1 className="text-3xl font-bold tracking-tight mb-4 text-white">Consistent Hashing</h1>
        <p className="text-sm text-neutral-400 mb-8 leading-relaxed">
          Learn how request loads are distributed across server nodes using modulo calculations and clockwise probing.
        </p>
        <div className="flex gap-4">
          <Link to="/login" className="flex-1 py-3 bg-cyan-400 text-neutral-950 font-bold rounded hover:bg-cyan-500 transition-colors text-center">
            Login
          </Link>
          <Link to="/signup" className="flex-1 py-3 border border-neutral-700 bg-neutral-800 rounded hover:bg-neutral-700 transition-colors text-center text-white">
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
