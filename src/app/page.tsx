"use client";

import {
  Command,
  CommandInput,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export default function Home() {
  const [input, setInput] = useState<string>("");
  const [searchResults, setSearchResults] = useState<{
    results: string[];
    duration: number;
  }>();

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setFailed(false);
      if (!input) return setSearchResults(undefined);
      try {
        const res = await fetch(
          `${API_URL}/api/search?q=${encodeURIComponent(input)}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error(`Search failed: ${res.status}`);
        setSearchResults(await res.json());
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(error);
        setSearchResults(undefined);
        setFailed(true);
      }
    };

    fetchData();
    return () => controller.abort();
  }, [input]);

  return (
    <main className="min-h-screen w-full px-4">
      <div className="flex flex-col gap-6 items-center pt-32 duration-500 animate-in animate fade-in-5 slide-in-from-bottom-2.5">
        <h1 className="text-5xl tracking-tighter font-bold">Search-it</h1>
        <p className="text-zinc-700 text-lg max-w-prose text-center">
          Country-name prefix search built with Next.js, Hono and Upstash Redis
          <br /> Type a few letters and get results as you type
        </p>
        <div className="max-w-md w-full">
          <Command shouldFilter={false} label="Search countries">
            <CommandInput
              value={input}
              onValueChange={(e) => setInput(e)}
              placeholder="Search countries..."
              maxLength={100}
              className="placeholder:text-zinc-500"
            />
            <CommandList>
              {failed ? (
                <p role="alert" className="py-6 text-center text-sm">
                  Search is not available. Try again later.
                </p>
              ) : null}

              {searchResults?.results.length === 0 ? (
                <CommandEmpty>No results found</CommandEmpty>
              ) : null}

              {searchResults?.results.length ? (
                <CommandGroup heading="Results">
                  {searchResults?.results.map((result) => (
                    <CommandItem
                      key={result}
                      value={result}
                      onSelect={setInput}
                    >
                      {result}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ) : null}

              {searchResults?.results ? (
                <>
                  <div className="h-px w-full bg-zinc-200"></div>
                  <p className="p-2 text-xs text-zinc-500">
                    Found {searchResults.results.length} results in{" "}
                    {searchResults?.duration
                      ? searchResults.duration.toFixed(0)
                      : null}
                    ms
                  </p>
                </>
              ) : null}
            </CommandList>
          </Command>
        </div>
      </div>
    </main>
  );
}
