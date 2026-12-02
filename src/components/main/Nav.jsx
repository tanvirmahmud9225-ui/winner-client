'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";

const Nav = () => {
    const pathName = usePathname()


    const links = [
        { name: "Home", path: "/" },
        { name: "Services", path: "/all-photos" },
        { name: "Dashboard", path: "/present" },
        // { name: "Attendence", path: "/present" },
    ]





    return (
        <div className="flex justify-center items-center gap-10 py-10">
            {
                links.map((link, ind) =>
                    <Link className={pathName == link.path ? "bg-green-500 py-1.5 px-5 rounded-sm text-2xl font-bold" : "text-2xl font-bold"} key={ind} href={link.path} >{link.name}</Link>
                )
            }
        </div>
    );
};

export default Nav;