import hasOwnProp from './has-own-prop';

const keys = Object.keys
    ? Object.keys
    : function (obj) {
          var i,
              res = [];
          for (i in obj) {
              if (hasOwnProp(obj, i)) {
                  res.push(i);
              }
          }
          return res;
      };

export { keys as default };
