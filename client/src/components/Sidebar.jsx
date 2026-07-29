import React, { useContext, useEffect, useState } from "react";
import assets from "../assets/assets.js";
import { useNavigate } from "react-router-dom";
import { ChatContext } from "../../context/ChatContext";
import { AuthContext } from "../../context/AuthContext";

const Sidebar = () => {
  const { getUsers, users, selectedUser, setSelectedUser, unseenMessages, setUnseenMessages } = useContext(ChatContext);
  const { authUser, logout, onlineUsers } = useContext(AuthContext);
  const [input, setInput] = useState("");
  const navigate = useNavigate();

  const searchTerm = input.trim().toLowerCase();
  const filteredUsers = searchTerm
    ? users.filter((user) => user.fullName?.toLowerCase().includes(searchTerm))
    : users;
  const isCurrentUserMatch = Boolean(
    searchTerm && authUser?.fullName?.toLowerCase().includes(searchTerm)
  );

  useEffect(() => {
    getUsers();
  }, [onlineUsers]);

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setUnseenMessages((prev) => ({ ...prev, [user._id]: 0 }));
    setInput("");
  };

  return (
    <div
      className={`bg-[#8185b2]/10 h-full p-5 rounded-r-xl overflow-y-scroll text-white ${
        selectedUser ? "max-md:hidden" : ""
      }`}
    >
      <div className="pb-5">
        <div className="flex justify-between items-center">
          <img src={assets.logo} alt="logo" className="max-w-40" />

          <div className="relative py-2 group">
            <img src={assets.menu_icon} alt="Menu" className="max-h-5 cursor-pointer" />

            <div className="absolute top-full right-0 z-20 w-32 p-5 rounded-md bg-[#282142] border border-gray-600 text-gray-100 hidden group-hover:block">
              <p onClick={() => navigate("/profile")} className="cursor-pointer text-sm">
                Edit Profile
              </p>
              <hr className="my-2 border-t border-gray-500" />
              <p onClick={() => logout()} className="cursor-pointer text-sm">
                Logout
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#282142] rounded-full flex items-center gap-2 py-3 px-4 mt-5">
          <img src={assets.search_icon} alt="Search" className="w-3" />
          <input
            onChange={(e) => setInput(e.target.value)}
            value={input}
            type="text"
            className="bg-transparent border-none outline-none text-white text-xs placeholder:text-[#c8c8c8] flex-1"
            placeholder="Search User..."
          />
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-lg bg-[#282142] p-3">
          <img
            src={authUser?.profilePic || assets.avatar_icon}
            alt="Your profile"
            className="h-10 w-10 rounded-full object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-medium">{authUser?.fullName}</p>
            <p className="text-xs text-green-400">You</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col">
        {isCurrentUserMatch && (
          <p className="px-2 py-3 text-center text-xs text-violet-300">
            This is your active account. You cannot chat with yourself.
          </p>
        )}
        {filteredUsers.length === 0 && !isCurrentUserMatch && (
          <p className="px-2 py-4 text-center text-xs text-neutral-400">
            No user found for “{input.trim()}”
          </p>
        )}
        {filteredUsers.map((user) => (
          <button
            type="button"
            key={user._id}
            onClick={() => handleUserSelect(user)}
            className={`relative flex w-full items-center gap-2 rounded p-2 pl-4 text-left cursor-pointer max-5m:text-5m ${
              selectedUser?._id === user._id && "bg-[#282142]/50"
            }`}
          >
            <img src={user?.profilePic || assets.avatar_icon} alt="" className="w-[35px] aspect-[1/1] rounded-full" />
            <div className="flex flex-col leading-5">
              <p>{user.fullName}</p>
              {onlineUsers.includes(user._id) ? (
                <span className="text-green-400 text-xs"> Online </span>
              ) : (
                <span className="text-neutral-400 text-xs"> Offline</span>
              )}
            </div>
            {unseenMessages[user._id] > 0 && (
              <p className="absolute top-4 right-4 text-xs h-5 w-5 flex justify-center items-center rounded-full bg-violet-500/50">
                {unseenMessages[user._id]}
              </p>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
