#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a{1, 3, 5, 7};
    int n = a.size();
    for (int i = 0; i < n; ++i) {
        for (int j = i; j < n; ++j) {
            for (int k = i; k <= j; ++k) cout << a[k] << " ";
            cout << endl;
        }
    }
    return 0;
}
