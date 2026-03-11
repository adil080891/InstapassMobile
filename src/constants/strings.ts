export const isConsole = (data?: any, str?: string) => {
    return console.log(JSON.stringify(data, null, 2), str ? `${str}` : 'Data=====>');
  };
  