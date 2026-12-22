const indexOf = Array.prototype.indexOf
    ? Array.prototype.indexOf
    : function (o) {
          // I know
          var i;
          for (i = 0; i < this.length; ++i) {
              if (this[i] === o) {
                  return i;
              }
          }
          return -1;
      };

export { indexOf as default };
