type DropdownCheckBoxType = {
  children: string;
};

export function DropdownCheckBox({ children }: DropdownCheckBoxType) {
  return (
    <>
      <div className="inline-flex items-center">
        <div></div>
        <input type="checkbox" />
        <div>{children}</div>
      </div>
    </>
  );
}
