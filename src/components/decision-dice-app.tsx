"use client";

import * as React from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from "@/components/ui/sidebar";
import { type DecisionList, type Item } from "@/lib/types";
import { suggestNewIdea } from "@/ai/flows/suggest-new-idea-from-description";
import { useToast } from "@/hooks/use-toast";
import ListSidebar from "./list-sidebar";
import MainContent from "./main-content";
import AppHeader from "./app-header";

const INITIAL_LISTS: DecisionList[] = [
  {
    id: "1",
    name: "Dinner Ideas",
    items: [
      { id: "1-1", name: "Pizza" },
      { id: "1-2", name: "Tacos" },
      { id: "1-3", name: "Sushi" },
      { id: "1-4", name: "Pasta" },
      { id: "1-5", name: "Burgers" },
    ],
  },
  {
    id: "2",
    name: "Weekend Activities",
    items: [
      { id: "2-1", name: "Go for a hike" },
      { id: "2-2", name: "Watch a movie" },
      { id: "2-3", name: "Visit a museum" },
      { id: "2-4", name: "Read a book" },
    ],
  },
];

export default function DecisionDiceApp() {
  const [isMounted, setIsMounted] = React.useState(false);
  const [lists, setLists] = React.useState<DecisionList[]>([]);
  const [selectedListId, setSelectedListId] = React.useState<string | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    setIsMounted(true);
    const storedLists = localStorage.getItem("decision-dice-lists");
    const storedSelectedId = localStorage.getItem("decision-dice-selected-id");
    if (storedLists) {
      setLists(JSON.parse(storedLists));
      if (storedSelectedId) {
        setSelectedListId(JSON.parse(storedSelectedId));
      } else {
        const firstListId = JSON.parse(storedLists)[0]?.id || null;
        setSelectedListId(firstListId);
      }
    } else {
      setLists(INITIAL_LISTS);
      setSelectedListId(INITIAL_LISTS[0]?.id || null);
    }
  }, []);

  React.useEffect(() => {
    if (isMounted) {
      localStorage.setItem("decision-dice-lists", JSON.stringify(lists));
      if(selectedListId) {
        localStorage.setItem("decision-dice-selected-id", JSON.stringify(selectedListId));
      }
    }
  }, [lists, selectedListId, isMounted]);

  const handleSelectList = (id: string) => {
    setSelectedListId(id);
  };

  const handleAddList = (name: string) => {
    const newList: DecisionList = {
      id: crypto.randomUUID(),
      name,
      items: [],
    };
    setLists((prev) => [...prev, newList]);
    setSelectedListId(newList.id);
    toast({ title: "List created", description: `"${name}" has been added.` });
  };

  const handleDeleteList = (id: string) => {
    setLists((prev) => {
      const newLists = prev.filter((list) => list.id !== id);
      if (selectedListId === id) {
        setSelectedListId(newLists[0]?.id || null);
      }
      return newLists;
    });
    toast({ title: "List deleted" });
  };

  const handleAddItem = (listId: string, itemName: string) => {
    const newItem: Item = { id: crypto.randomUUID(), name: itemName };
    setLists((prev) =>
      prev.map((list) =>
        list.id === listId
          ? { ...list, items: [...list.items, newItem] }
          : list
      )
    );
    toast({ title: "Item added", description: `"${itemName}" has been added to the list.` });
  };
  
  const handleDeleteItem = (listId: string, itemId: string) => {
    setLists((prev) =>
      prev.map((list) =>
        list.id === listId
          ? { ...list, items: list.items.filter((item) => item.id !== itemId) }
          : list
      )
    );
    toast({ title: "Item deleted" });
  };

  const handleSuggestItem = async (listId: string): Promise<string | undefined> => {
    const list = lists.find((l) => l.id === listId);
    if (!list) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not find the list to suggest an item for.",
      });
      return;
    }

    try {
      const result = await suggestNewIdea({
        description: list.name,
        existingIdeas: list.items.map((i) => i.name),
      });

      if (result.newIdea) {
        handleAddItem(listId, result.newIdea);
        return result.newIdea;
      }
    } catch (error) {
      console.error("AI suggestion failed:", error);
      toast({
        variant: "destructive",
        title: "AI Suggestion Failed",
        description: "Could not generate a new idea. Please try again.",
      });
    }
  };

  const selectedList = lists.find((list) => list.id === selectedListId);

  if (!isMounted) {
    return null; // or a loading skeleton
  }

  return (
    <SidebarProvider>
      <Sidebar side="left">
        <ListSidebar
          lists={lists}
          selectedListId={selectedListId}
          onSelectList={handleSelectList}
          onAddList={handleAddList}
          onDeleteList={handleDeleteList}
        />
      </Sidebar>
      <SidebarInset>
        <AppHeader />
        <MainContent
          key={selectedList?.id}
          selectedList={selectedList}
          onAddItem={(itemName) => selectedListId && handleAddItem(selectedListId, itemName)}
          onDeleteItem={(itemId) => selectedListId && handleDeleteItem(selectedListId, itemId)}
          onSuggestItem={() => selectedListId && handleSuggestItem(selectedListId)}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
