'use client';

import { useChallengeParams } from '@/lib/hooks/use-challenge-params';
import { challengeTagsQuery } from '@/lib/api/challenge';
import { ChallengeTag } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';

const DEFAULT_TAGS: ChallengeTag[] = [
  'all',
  'general',
  'web',
  'forensics',
  'pwn',
  'rev',
  'crypto',
  'osint',
];

const ChallengeTagsSidebar = () => {
  const { tag: selectedTag, updateTag } = useChallengeParams();
  const { data: apiTags } = useQuery(challengeTagsQuery());

  const tags: string[] =
    apiTags && apiTags.length > 0
      ? ['all', ...apiTags.filter((t) => t !== 'all')]
      : DEFAULT_TAGS;

  return (
    <div className="w-36 pr-4 sticky top-0 h-full">
      <div className="h-16 flex items-center justify-end">
        <h3 className="tracking-widest text-foreground uppercase text-xs">
          Categories
        </h3>
      </div>
      <div className="flex flex-col gap-4">
        {tags.map((tag) => (
          <div
            key={tag}
            onClick={() => updateTag(tag as ChallengeTag)}
            className={cn(
              'h-8 px-4 flex flex-col justify-center uppercase text-sm text-right border-r-1',
              'transition-all duration-150 cursor-pointer',
              selectedTag === tag
                ? 'text-foreground border-r-2 border-primary font-bold'
                : 'text-muted-foreground border-muted-foreground font-medium hover:border-secondary-foreground hover:text-secondary-foreground'
            )}
          >
            {tag}
          </div>
        ))}
      </div>
    </div>
  );
};

export { ChallengeTagsSidebar };
