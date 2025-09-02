"use client";

import * as React from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from "@/components/ui/sidebar";
import { type DecisionList, type Item } from "@/lib/types";
import { suggestNewIdea } from "@/ai/flows/suggest-new-idea-from-description";
import { explainChoice } from "@/ai/flows/explain-choice";
import { useToast } from "@/hooks/use-toast";
import ListSidebar from "./list-sidebar";
import MainContent from "./main-content";
import AppHeader from "./app-header";
import { v4 as uuidv4 } from 'uuid';


const PREMADE_LISTS: DecisionList[] = [
  {
    id: "premade-1",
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
    id: "premade-2",
    name: "Weekend Activities",
    items: [
      { id: "2-1", name: "Go for a hike" },
      { id: "2-2", name: "Watch a movie" },
      { id: "2-3", name: "Visit a museum" },
      { id: "2-4", name: "Read a book" },
    ],
  },
  {
    id: "premade-3",
    name: "Movie Night Genres",
    items: [
      { id: "3-1", name: "Comedy" },
      { id: "3-2", name: "Horror" },
      { id: "3-3", name: "Action" },
      { id: "3-4", name: "Sci-Fi" },
      { id: "3-5", name: "Documentary" },
    ],
  },
  {
    id: "premade-4",
    name: "Study or Chill?",
    items: [
        { id: "4-1", name: "Study for 1 hour" },
        { id: "4-2", name: "Take a 30-min break" },
        { id: "4-3", name: "Review notes" },
        { id: "4-4", name: "Watch a lecture video" },
        { id: "4-5", name: "Listen to a podcast" },
    ],
  },
];

export default function SarudzaApp() {
  const [isMounted, setIsMounted] = React.useState(false);
  const [lists, setLists] = React.useState<DecisionList[]>([]);
  const [selectedListId, setSelectedListId] = React.useState<string | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    setIsMounted(true);
    const storedLists = localStorage.getItem("sarudzaAI-lists");
    const storedSelectedId = localStorage.getItem("sarudzaAI-selected-id");
    if (storedLists) {
      setLists(JSON.parse(storedLists));
      if (storedSelectedId) {
        setSelectedListId(JSON.parse(storedSelectedId));
      } else {
        const firstListId = JSON.parse(storedLists)[0]?.id || null;
        setSelectedListId(firstListId);
      }
    } else {
      // Add first premade list by default
      const defaultList = {
        ...PREMADE_LISTS[0],
        id: uuidv4(),
        items: PREMADE_LISTS[0].items.map(item => ({...item, id: uuidv4()})),
      };
      setLists([defaultList]);
      setSelectedListId(defaultList.id);
    }
  }, []);

  React.useEffect(() => {
    if (isMounted) {
      localStorage.setItem("sarudzaAI-lists", JSON.stringify(lists));
      if(selectedListId) {
        localStorage.setItem("sarudzaAI-selected-id", JSON.stringify(selectedListId));
      }
    }
  }, [lists, selectedListId, isMounted]);

  const handleSelectList = (id: string) => {
    setSelectedListId(id);
  };

  const handleAddList = (name: string) => {
    const newList: DecisionList = {
      id: uuidv4(),
      name,
      items: [],
    };
    setLists((prev) => [...prev, newList]);
    setSelectedListId(newList.id);
    toast({ title: "List created", description: `"${name}" has been added.` });
  };
  
  const handleAddPremadeList = (premadeList: DecisionList) => {
    if (lists.find(l => l.name === premadeList.name)) {
      toast({
        variant: 'destructive',
        title: 'List already exists',
        description: `You already have a list named "${premadeList.name}".`,
      });
      return;
    }
    const newList: DecisionList = {
      ...premadeList,
      id: uuidv4(),
      items: premadeList.items.map(item => ({ ...item, id: uuidv4() })),
    };
    setLists(prev => [...prev, newList]);
    setSelectedListId(newList.id);
    toast({
      title: 'List Added!',
      description: `"${newList.name}" has been added to your lists.`,
    });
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
    const newItem: Item = { id: uuidv4(), name: itemName };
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

  const handleExplainChoice = async (listId: string, choice: string): Promise<string | undefined> => {
    const list = lists.find((l) => l.id === listId);
    if (!list) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not find the list to explain the choice for.",
      });
      return;
    }

    try {
      const result = await explainChoice({
        listName: list.name,
        options: list.items.map((i) => i.name),
        choice: choice,
      });

      return result.explanation;
    } catch (error) {
      console.error("AI explanation failed:", error);
      toast({
        variant: "destructive",
        title: "AI Explanation Failed",
        description: "Could not generate an explanation. Please try again.",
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
          premadeLists={PREMADE_LISTS.filter(
            p => !lists.some(l => l.name === p.name)
          )}
          onAddPremadeList={handleAddPremadeList}
        />
      </Sidebar>
      <SidebarInset>
        <AppHeader />
        <MainContent
          key={selectedList?.id}
          selectedList={selectedList}
          onAddItem={(itemName) => selectedListId && handleAddItem(selectedListId, itemName)}
          onDeleteItem={(itemId) => selectedListId && handleDeleteItem(selectedListId, itemId)}
          onSuggestItem={() => selectedListId ? handleSuggestItem(selectedListId) : Promise.resolve(undefined)}
          onExplainChoice={(choice) => selectedListId ? handleExplainChoice(selectedListId, choice) : Promise.resolve(undefined)}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
