'use client'

import Image from 'next/image';

interface CastMemberCardProps {
  person: {
    id: number;
    name: string;
    character: string;
    profile_path: string;
  };
}

const CastMemberCard = ({ person }: CastMemberCardProps) => {
  const profileUrl = person.profile_path
    ? `https://image.tmdb.org/t/p/w200${person.profile_path}`
    : 'https://via.placeholder.com/200x300'; // Placeholder image

  return (
    <div className="flex flex-col items-center text-center">
      <Image
        src={profileUrl}
        alt={person.name}
        width={100}
        height={150}
        className="rounded-full object-cover w-24 h-24 mb-2 border-2 border-border"
      />
      <p className="font-bold text-sm">{person.name}</p>
      <p className="text-xs text-muted-foreground">{person.character}</p>
    </div>
  );
};

export default CastMemberCard;
