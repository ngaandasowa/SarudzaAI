"use client";

import * as React from "react";
import { type DecisionList } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dice5, Sparkles, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface RandomizerProps {
  list: DecisionList;
  onAddItem: (itemName: string) => void;
  onSuggestItem: () => Promise<string | undefined>;
}

export default function Randomizer({ list, onAddItem, onSuggestItem }: RandomizerProps) {
  const [randomizedItem, setRandomizedItem] = React.useState<string | null>(null);
  const [isRolling, setIsRolling] = React.useState(false);
  const [quickAddItem, setQuickAddItem] = React.useState("");
  const [isSuggesting, setIsSuggesting] = React.useState(false);
  const [newItemFromSuggestion, setNewItemFromSuggestion] = React.useState<string | null>(null);

  const handleRandomize = () => {
    if (list.items.length === 0) {
      setRandomizedItem("Add some items to the list first!");
      return;
    }
    setIsRolling(true);
    setRandomizedItem(null);
    setNewItemFromSuggestion(null);

    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * list.items.length);
      setRandomizedItem(list.items[randomIndex].name);
      setIsRolling(false);
    }, 500); // Simulate a roll
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickAddItem.trim()) {
      onAddItem(quickAddItem.trim());
      setQuickAddItem("");
    }
  };

  const handleSuggestion = async () => {
    setIsSuggesting(true);
    setRandomizedItem(null);
    const newIdea = await onSuggestItem();
    if (newIdea) {
      setNewItemFromSuggestion(newIdea);
      setRandomizedItem(newIdea);
    }
    setIsSuggesting(false);
  };
  
  return (
    <div className="flex flex-col items-center gap-8 py-8">
      <Card className="w-full max-w-md text-center shadow-lg">
        <CardHeader>
          <CardTitle className="text-muted-foreground">Your Suggestion:</CardTitle>
        </CardHeader>
        <CardContent className="h-32 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={randomizedItem || "prompt"}
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: -20 }}
                 transition={{ duration: 0.3 }}
                className="flex flex-col items-center"
              >
              {isRolling || isSuggesting ? (
                <Dice5 className="h-12 w-12 animate-spin text-primary" />
              ) : randomizedItem ? (
                <>
                <p className="text-4xl font-bold text-accent">{randomizedItem}</p>
                {newItemFromSuggestion && randomizedItem === newItemFromSuggestion && (
                   <span className="text-sm text-muted-foreground mt-2 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-yellow-500" />
                      AI Suggested & Added
                   </span>
                )}
                </>
              ) : (
                <p className="text-xl text-muted-foreground">Roll the dice to get a suggestion!</p>
              )}
              </motion.div>
            </AnimatePresence>
        </CardContent>
      </Card>
      
      <Button 
        size="lg" 
        className="w-full max-w-md h-16 text-2xl font-bold shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground"
        onClick={handleRandomize}
        disabled={isRolling || isSuggesting || list.items.length === 0}
      >
        <Dice5 className="mr-4 h-8 w-8" /> Roll the Dice
      </Button>
      
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Quick Add</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleQuickAdd} className="flex gap-2">
            <Input 
              placeholder="Add a new idea..."
              value={quickAddItem}
              onChange={(e) => setQuickAddItem(e.target.value)}
              disabled={isSuggesting}
            />
            <Button type="submit" disabled={!quickAddItem.trim() || isSuggesting}>
              <Plus className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only sm:ml-2">Add</span>
            </Button>
          </form>
          <Button 
            variant="outline" 
            className="w-full border-accent text-accent hover:bg-accent/10 hover:text-accent"
            onClick={handleSuggestion}
            disabled={isSuggesting || isRolling}
          >
            <Sparkles className="mr-2 h-4 w-4" /> 
            {isSuggesting ? 'Thinking...' : 'Suggest an Idea with AI'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
