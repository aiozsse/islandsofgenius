import { useRouter } from "next/router";
import { useState } from "react";

const SearchBar = () => {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      return;
    }

    router.push(`/search?q=${encodeURIComponent(trimmedQuery)}`);
  };

  return (
    <div className="border-b-[1px] border-neutral-800 p-5">
      <form onSubmit={onSubmit}>
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search..."
          aria-label="Search"
          className="
            w-full
            rounded-xl
            border
            border-neutral-800
            bg-white
            px-4
            py-3
            text-black
            outline-none
            placeholder:text-neutral-500
            focus:border-neutral-500
          "
        />
      </form>
    </div>
  );
};

export default SearchBar;