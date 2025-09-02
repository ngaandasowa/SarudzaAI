export type Item = {
  id: string;
  name: string;
};

export type DecisionList = {
  id: string;
  name: string;
  items: Item[];
};
