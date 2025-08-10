"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { generateMotivationalQuote, type MotivationalQuoteOutput } from "@/ai/flows/generate-motivational-quote";
import { Loader2 } from "lucide-react";

const QUOTE_INTERVAL_MS = 10000;
const FADE_DURATION_MS = 500;

export function QuoteDisplay() {
  const [quoteData, setQuoteData] = useState<MotivationalQuoteOutput | null>(null);
  const [isFading, setIsFading] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialLoad = useRef(true);

  const fetchQuote = useCallback(async () => {
    try {
      const newQuote = await generateMotivationalQuote({});
      setQuoteData(newQuote);
    } catch (error) {
      console.error("Failed to fetch motivational quote:", error);
      setQuoteData({
        quote: "The journey of a thousand miles begins with a single step.",
        author: "Lao Tzu",
      });
    }
  }, []);

  const triggerRefresh = useCallback(() => {
    setIsFading(true);
  }, []);

  // Effect to fetch data when fading starts
  useEffect(() => {
    if (isFading) {
      const fadeOutTimer = setTimeout(() => {
        fetchQuote().finally(() => {
          setIsFading(false);
          isInitialLoad.current = false;
        });
      }, FADE_DURATION_MS);
      return () => clearTimeout(fadeOutTimer);
    }
  }, [isFading, fetchQuote]);

  // Effect for timer and visibility
  useEffect(() => {
    const startTimer = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(triggerRefresh, QUOTE_INTERVAL_MS);
    };

    if (!isFading && !isInitialLoad.current) {
      startTimer();
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (timerRef.current) clearTimeout(timerRef.current);
      } else {
        triggerRefresh();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isFading, triggerRefresh]);

  return (
    <div className="relative flex flex-col items-center justify-center text-center max-w-4xl mx-auto min-h-[250px] w-full">
      {isInitialLoad.current && isFading ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : (
        <div
          className={`transition-opacity duration-500 ease-in-out w-full ${isFading ? "opacity-0" : "opacity-100"}`}
        >
          {quoteData && (
            <>
              <blockquote className="text-3xl md:text-5xl font-headline leading-tight md:leading-snug mb-6 font-bold">
                <span className="text-primary">&ldquo;</span>
                {quoteData.quote}
                <span className="text-primary">&rdquo;</span>
              </blockquote>
              <cite className="text-xl md:text-2xl text-muted-foreground not-italic">
                &mdash; {quoteData.author}
              </cite>
            </>
          )}
        </div>
      )}
    </div>
  );
}
