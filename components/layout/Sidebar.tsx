import { signOut } from 'next-auth/react';

import useCurrentUser from '@/hooks/useCurrentUser';

import SidebarItem from './SidebarItem';
import SidebarLogo from './SidebarLogo';
import SidebarTweetButton from './SidebarTweetButton';

const TwoIslandsIcon = () => (
  <span className="text-2xl whitespace-nowrap">🏝️🏝️</span>
);

const BrainIcon = () => (
  <span className="text-2xl">🧠</span>
);

const IslandIcon = () => (
  <span className="text-2xl">🏝️</span>
);

const DisconnectIcon = () => (
  <span className="text-2xl whitespace-nowrap">
    🏝️&nbsp;&nbsp;🏝️
  </span>
);

const Sidebar = () => {
  const { data: currentUser } = useCurrentUser();

  const items = [
    {
      icon: TwoIslandsIcon,
      label: 'Home',
      href: '/',
    },
    {
      icon: BrainIcon,
      label: 'Connections',
      href: '/notifications',
      auth: true,
      alert: currentUser?.hasNotification,
    },
    {
      icon: IslandIcon,
      label: 'Island',
      href: `/users/${currentUser?.id}`,
      auth: true,
    },
  ];

  return (
    <div className="col-span-1 h-full w-[56px] md:w-auto pr-0 md:pr-6">
      <div className="flex flex-col items-center md:items-end">
        <div className="w-[56px] md:w-full lg:w-[230px] space-y-2">

          {/* Desktop Logo */}
          <div className="hidden lg:block">
            <SidebarLogo />
          </div>

          {items.map((item) => (
            <SidebarItem
              key={item.href}
              alert={item.alert}
              auth={item.auth}
              href={item.href}
              icon={item.icon}
              label={item.label}
            />
          ))}

          {currentUser && (
            <SidebarItem
              onClick={() => signOut()}
              icon={DisconnectIcon}
              label="Disconnect"
            />
          )}

          {/* Desktop Tweet Button */}
          <div className="hidden lg:block">
            <SidebarTweetButton />
          </div>

        </div>
      </div>
    </div>
  );
};

export default Sidebar;

/*import { signOut } from 'next-auth/react';

import useCurrentUser from '@/hooks/useCurrentUser';

import SidebarItem from './SidebarItem';
import SidebarLogo from './SidebarLogo';
import SidebarTweetButton from './SidebarTweetButton';

const TwoIslandsIcon = () => (
  <span className="text-2xl">🏝️🏝️</span>
);

const BrainIcon = () => (
  <span className="text-2xl">🧠</span>
);

const IslandIcon = () => (
  <span className="text-2xl">🏝️</span>
);

const DisconnectIcon = () => (
  <span className="text-2xl">
    🏝️&nbsp;&nbsp;🏝️
  </span>
);

const Sidebar = () => {
  const { data: currentUser } = useCurrentUser();

  const items = [
    {
      icon: TwoIslandsIcon,
      label: 'Home',
      href: '/',
    },
    {
      icon: BrainIcon,
      label: 'Connections',
      href: '/notifications',
      auth: true,
      alert: currentUser?.hasNotification
    },
    {
      icon: IslandIcon,
      label: 'Island',
      href: `/users/${currentUser?.id}`,
      auth: true,
    },
  ];

  return (
    <div className="col-span-1 h-full pr-4 md:pr-6">
      <div className="flex flex-col items-end">
        <div className="space-y-2 lg:w-[230px]">
          <SidebarLogo />

          {items.map((item) => (
            <SidebarItem
              key={item.href}
              alert={item.alert}
              auth={item.auth}
              href={item.href}
              icon={item.icon}
              label={item.label}
            />
          ))}

          {currentUser && (
            <SidebarItem
              onClick={() => signOut()}
              icon={DisconnectIcon}
              label="Disconnect"
            />
          )}

          <SidebarTweetButton />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;*/

/*import { signOut } from 'next-auth/react';
import { BiLogOut } from 'react-icons/bi';
import { BsHouseFill, BsBellFill } from 'react-icons/bs';
import { FaUser } from 'react-icons/fa';

import useCurrentUser from '@/hooks/useCurrentUser';

import SidebarItem from './SidebarItem';
import SidebarLogo from './SidebarLogo';
import SidebarTweetButton from './SidebarTweetButton';

const Sidebar = () => {
  const { data: currentUser } = useCurrentUser();

  const items = [
    {
      icon: BsHouseFill,
      label: 'Home',
      href: '/',
    },
    {
      icon: BsBellFill,
      label: 'Connections',
      href: '/notifications',
      auth: true,
      alert: currentUser?.hasNotification
    },
    {
      icon: FaUser,
      label: 'Island',
      href: `/users/${currentUser?.id}`,
      auth: true,
    },
  ]

  return (
    <div className="col-span-1 h-full pr-4 md:pr-6">
        <div className="flex flex-col items-end">
          <div className="space-y-2 lg:w-[230px]">
            <SidebarLogo/>
            {items.map((item) => (
              <SidebarItem
                key={item.href}
                alert={item.alert}
                auth={item.auth}
                href={item.href} 
                icon={item.icon} 
                label={item.label}
              />
            ))}
            {currentUser && <SidebarItem onClick={() => signOut()} icon={BiLogOut} label="Disconnect" />}
            <SidebarTweetButton />
          </div>
        </div>
      </div>
  )
};

export default Sidebar;*/