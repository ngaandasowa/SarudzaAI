"use client";

import * as React from "react";
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
} from "@/components/ui/sidebar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { List, Plus, Trash2 } from "lucide-react";
import { type DecisionList } from "@/lib/types";

interface ListSidebarProps {
  lists: DecisionList[];
  selectedListId: string | null;
  onSelectList: (id: string) => void;
  onAddList: (name: string) => void;
  onDeleteList: (id: string) => void;
}

export default function ListSidebar({
  lists,
  selectedListId,
  onSelectList,
  onAddList,
  onDeleteList,
}: ListSidebarProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false);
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
      </SidebarContent>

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
    </>
  );
}
