"use client";

import * as React from "react";
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { List, Plus, Trash2, Library, Code, X } from "lucide-react";
import { type DecisionList } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";


interface ListSidebarProps {
  lists: DecisionList[];
  selectedListId: string | null;
  onSelectList: (id: string) => void;
  onAddList: (name: string) => void;
  onDeleteList: (id: string) => void;
  premadeLists: DecisionList[];
  onAddPremadeList: (list: DecisionList) => void;
}

export default function ListSidebar({
  lists,
  selectedListId,
  onSelectList,
  onAddList,
  onDeleteList,
  premadeLists,
  onAddPremadeList,
}: ListSidebarProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false);
  const [isPremadeDialogOpen, setIsPremadeDialogOpen] = React.useState(false);
  const [newListName, setNewListName] = React.useState("");

  const handleAddList = (e: React.FormEvent) => {
    e.preventDefault();
    if (newListName.trim()) {
      onAddList(newListName.trim());
      setNewListName("");
      setIsAddDialogOpen(false);
    }
  };

  return (
    <>
      <SidebarHeader>
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Your Lists</h2>
          <Button variant="ghost" size="icon" onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="h-5 w-5" />
            <span className="sr-only">Add new list</span>
          </Button>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <ScrollArea className="h-full">
            <SidebarMenu>
            {lists.map((list) => (
                <SidebarMenuItem key={list.id}>
                <SidebarMenuButton
                    onClick={() => onSelectList(list.id)}
                    isActive={selectedListId === list.id}
                    tooltip={{ children: list.name, className: "bg-primary text-primary-foreground" }}
                >
                    <List />
                    <span>{list.name}</span>
                </SidebarMenuButton>
                <SidebarMenuAction
                    onClick={(e) => {
                    e.stopPropagation();
                    onDeleteList(list.id);
                    }}
                    showOnHover
                    aria-label="Delete list"
                >
                    <Trash2 />
                </SidebarMenuAction>
                </SidebarMenuItem>
            ))}
            </SidebarMenu>
        </ScrollArea>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter>
        <Button variant="outline" onClick={() => setIsPremadeDialogOpen(true)} disabled={premadeLists.length === 0}>
            <Library className="mr-2" />
            Add a premade list
        </Button>
        <Drawer>
            <DrawerTrigger asChild>
                <Button variant="ghost">
                    <Code className="mr-2" />
                    Developer Info
                </Button>
            </DrawerTrigger>
            <DrawerContent>
                <div className="mx-auto w-full max-w-sm">
                    <DrawerHeader>
                        <DrawerTitle>Developer Info</DrawerTitle>
                        <DrawerDescription>Contact & Support Information</DrawerDescription>
                    </DrawerHeader>
                    <div className="p-4 pb-0">
                        <div className="space-y-4">
                            <div>
                                <h3 className="font-semibold">Developer</h3>
                                <p className="text-muted-foreground">Ngaavongwe Ndasowampange</p>
                            </div>
                            <div>
                                <h3 className="font-semibold">Support</h3>
                                <p className="text-muted-foreground">For those who would like to support the developer.</p>
                            </div>
                            <div>
                                <h3 className="font-semibold">Suggestions</h3>
                                <Link href="https://wa.me/+263783827570" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                    Send suggestions via WhatsApp
                                </Link>
                            </div>
                        </div>
                    </div>
                    <DrawerFooter>
                        <DrawerClose asChild>
                            <Button variant="outline">Close</Button>
                        </DrawerClose>
                    </DrawerFooter>
                </div>
                 <DrawerClose asChild>
                    <Button variant="ghost" size="icon" className="absolute top-3 right-3">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </Button>
                </DrawerClose>
            </DrawerContent>
        </Drawer>

      </SidebarFooter>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a New List</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddList}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  className="col-span-3"
                  autoFocus
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Create List</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isPremadeDialogOpen} onOpenChange={setIsPremadeDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Choose a Premade List</DialogTitle>
            <DialogDescription>
              Get started quickly with one of our premade dice packs.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] -mx-6 px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
              {premadeLists.map(list => (
                <Card 
                  key={list.id} 
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => {
                    onAddPremadeList(list);
                    setIsPremadeDialogOpen(false);
                  }}
                >
                  <CardHeader>
                    <CardTitle className="text-lg">{list.name}</CardTitle>
                    <CardDescription>{list.items.length} items</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}
