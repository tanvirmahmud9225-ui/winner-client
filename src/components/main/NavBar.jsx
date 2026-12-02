import Image from 'next/image';
import React from 'react';
import { Button } from '../ui/button';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Outdent } from 'lucide-react';

import Nav from './Nav';
import { OutdentIcon } from 'lucide-react';


const NavBar = async () => {


    // const session = await auth.api.getSession({
    //     headers: await headers()
    // })
    // const user = session?.user || ""

    const user = false



    return (
        <div>
            <div className='flex flex-wrap justify-between items-center'>
                <div className=''>
                    <Image
                        src={'/logo.png'}
                        alt=''
                        width={'500'}
                        height={'500'}
                        className='w-20'
                    />
                </div>
                <div className=''>
                    <Nav />
                </div>
                <div >
                    {
                        user ?
                            <div className='flex items-center gap-4'>
                                <div>
                                    <Avatar size="lg">
                                        <AvatarImage
                                            src={user?.image}
                                            alt="@shadcn"
                                            className="grayscale"
                                        />
                                        <AvatarFallback>CN</AvatarFallback>
                                    </Avatar >
                                </div>

                                <div>
                                    {/* <Button className={'bg-primary text-white text-xl py-4.5'} variant="outline">
                                        Sign Out
                                    </Button> */}
                                    <OutdentIcon />
                                </div>
                            </div>
                            :
                            <div>
                                <Button asChild={true} className={'bg-primary text-white text-xl py-4.5'} variant="outline">
                                    <Link className='block w-full p-5' href={'/signup'}>SignUp</Link>
                                </Button>
                                <Button asChild={true} className={'ml-4 text-xl py-4.5'} variant="outline">
                                    <Link className='block w-full p-5' href={'/signin'}>SignIn</Link>
                                </Button>
                            </div>
                    }
                </div>
            </div>
        </div>
    );
};

export default NavBar;