#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a{1, 3, 5, 7};
    cout << *max_element(a.begin(), a.end());
    return 0;
}
