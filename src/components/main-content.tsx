"use client";

import { type DecisionList } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Randomizer from "./randomizer";
import ItemManager from "./item-manager";
import { Dices, LayoutList } from "lucide-react";

interface MainContentProps {
  selectedList: DecisionList | undefined;
  onAddItem: (itemName: string) => void;
  onDeleteItem: (itemId: string) => void;
  onSuggestItem: () => Promise<string | undefined>;
  onExplainChoice: (choice: string) => Promise<string | undefined>;
  onSuggestFromContext: (context: string) => Promise<string | undefined>;
}

export default function MainContent({
  selectedList,
  onAddItem,
  onDeleteItem,
  onSuggestItem,
  onExplainChoice,
  onSuggestFromContext,
}: MainContentProps) {

  if (!selectedList) {
    return (
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm m-4">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">No list selected</h3>
          <p className="text-sm text-muted-foreground">
            Create or select a list from the sidebar to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <h2 className="text-3xl font-bold tracking-tight mb-4">{selectedList.name}</h2>
      <Tabs defaultValue="randomizer" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="randomizer"><Dices className="mr-2" /> Randomizer</TabsTrigger>
          <TabsTrigger value="manage"><LayoutList className="mr-2" /> Manage Items</TabsTrigger>
        </TabsList>
        <TabsContent value="randomizer">
          <Randomizer 
            list={selectedList}
            onAddItem={onAddItem}
            onSuggestItem={onSuggestItem}
            onExplainChoice={onExplainChoice}
            onSuggestFromContext={onSuggestFromContext}
          />
        </TabsContent>
        <TabsContent value="manage">
          <ItemManager 
            list={selectedList}
            onAddItem={onAddItem}
            onDeleteItem={onDeleteItem}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
